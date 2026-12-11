//! Toasts and the chime for finished timers (ADR 0006, ADR 0015).
use std::sync::atomic::{AtomicI64, Ordering};

use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

use crate::model::{Timer, TimerState};
use crate::time_format::local_time_text;

static CHIME: &[u8] = include_bytes!("../resources/chime.wav");
static LAST_CHIME_AT: AtomicI64 = AtomicI64::new(i64::MIN);
const CHIME_GAP_MILLISECONDS: i64 = 1_000;

/// How a timer's end is worded: live, or found finished at launch.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Moment {
    Live,
    WhileClosed,
}

pub fn toast_text(timer: &Timer, moment: Moment, hour12: bool) -> (String, String) {
    let finished_at = match timer.state {
        TimerState::Done { finished_at } => finished_at,
        _ => 0,
    };
    let time = local_time_text(finished_at, hour12);
    match moment {
        Moment::Live => (format!("{} is done", timer.name), format!("Timer ended at {time}.")),
        Moment::WhileClosed => (
            format!("{} finished at {time} while ClockTool was closed", timer.name),
            "Open ClockTool to start it again.".to_string(),
        ),
    }
}

/// One toast per finished timer. Timers found finished at launch get one chime for the
/// batch; a live finish rings through the alarm instead (ADR 0026).
pub fn announce(app: &AppHandle, finished: &[Timer], moment: Moment, hour12: bool) {
    for timer in finished {
        let (title, body) = toast_text(timer, moment, hour12);
        if let Err(error) = app.notification().builder().title(&title).body(&body).show() {
            log::warn!("could not show the toast for {}: {error}", timer.name);
        }
        log::info!("{title}");
    }
    if moment == Moment::WhileClosed && !finished.is_empty() {
        play_chime(chrono::Utc::now().timestamp_millis());
    }
}

/// Whether a chime may play now, at most once a second, so many timers ending together
/// make one sound.
pub fn should_chime(last: i64, now: i64) -> bool {
    last == i64::MIN || now - last >= CHIME_GAP_MILLISECONDS
}

pub fn play_chime(now: i64) {
    let last = LAST_CHIME_AT.load(Ordering::Relaxed);
    if !should_chime(last, now) {
        return;
    }
    LAST_CHIME_AT.store(now, Ordering::Relaxed);
    play_sound();
}

#[cfg(windows)]
fn play_sound() {
    use windows_sys::Win32::Media::Audio::{PlaySoundW, SND_ASYNC, SND_MEMORY, SND_NODEFAULT};
    // SAFETY: CHIME is a static WAV image that outlives the asynchronous playback.
    let played = unsafe {
        PlaySoundW(CHIME.as_ptr().cast(), std::ptr::null_mut(), SND_MEMORY | SND_ASYNC | SND_NODEFAULT)
    };
    if played == 0 {
        log::warn!("could not play the chime");
    }
}

#[cfg(not(windows))]
fn play_sound() {}

#[cfg(test)]
mod tests {
    use super::*;

    fn done_timer() -> Timer {
        Timer {
            id: "t1".into(),
            name: "Tea".into(),
            duration_milliseconds: 1_000,
            state: TimerState::Done { finished_at: 0 },
        }
    }

    #[test]
    fn chime_plays_at_most_once_a_second() {
        assert!(should_chime(i64::MIN, 0));
        assert!(!should_chime(5_000, 5_400));
        assert!(should_chime(5_000, 6_000));
    }

    #[test]
    fn toast_text_names_the_timer() {
        let (title, _) = toast_text(&done_timer(), Moment::Live, false);
        assert_eq!(title, "Tea is done");
        let (missed, _) = toast_text(&done_timer(), Moment::WhileClosed, false);
        assert!(missed.starts_with("Tea finished at "));
        assert!(missed.ends_with(" while ClockTool was closed"));
    }

    #[test]
    fn chime_is_a_wav_file() {
        assert_eq!(&CHIME[..4], b"RIFF");
        assert_eq!(&CHIME[8..12], b"WAVE");
    }
}
