//! Timer engine. Timers are stored as wall clock end times in Unix milliseconds,
//! and the engine compares them with the system clock once a second (ADR 0006).
//! Checking every second, instead of sleeping until the next end time, keeps alerts
//! right after the PC sleeps or its clock changes.
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};

use crate::app_state::AppState;
use crate::model::{StateView, TimerState};
use crate::notifier::{self, Moment};
use crate::timers;

pub const STATE_EVENT: &str = "state-changed";

/// True when a running timer that ends at `ends_at` should fire at `now`, both in Unix milliseconds.
pub fn is_due(ends_at: i64, now: i64) -> bool {
    now >= ends_at
}

pub fn now() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

pub fn publish(app: &AppHandle, view: &StateView) {
    crate::tray::show_ringing(app, !view.ringing.is_empty());
    if let Err(error) = app.emit(STATE_EVENT, view) {
        log::warn!("could not send the new state to the window: {error}");
    }
}

pub fn spawn(app: AppHandle) {
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(1));
        tick(&app, now());
    });
}

fn tick(app: &AppHandle, now: i64) {
    finish_due(app, now);
    ring(app, now);
}

/// Stop one timer's ringing, or every timer's when `id` is None, and tell the windows.
pub fn stop_ringing(app: &AppHandle, id: Option<&str>) -> Result<StateView, String> {
    let state = app.state::<AppState>();
    state.with_alarm(|alarm| alarm.stop(id))?;
    let view = state.view()?;
    publish(app, &view);
    Ok(view)
}

fn ring(app: &AppHandle, now: i64) {
    let state = app.state::<AppState>();
    let Ok((has_expired, should_chime)) = state.with_alarm(|alarm| (alarm.expire(now), alarm.take_chime(now))) else {
        return;
    };
    if has_expired && let Ok(view) = state.view() {
        publish(app, &view);
    }
    if should_chime {
        notifier::play_chime(now);
    }
}

fn finish_due(app: &AppHandle, now: i64) {
    let state = app.state::<AppState>();
    let has_due = state
        .read(|data| {
            data.timers
                .iter()
                .any(|timer| matches!(timer.state, TimerState::Running { ends_at } if is_due(ends_at, now)))
        })
        .unwrap_or(false);
    if !has_due {
        return;
    }
    match state.update(|data| Ok(timers::collect_due(&mut data.timers, now))) {
        Ok((finished, _)) => {
            let ids = finished.iter().map(|timer| timer.id.clone());
            if let Err(error) = state.with_alarm(|alarm| alarm.start(ids, now)) {
                log::error!("could not ring for finished timers: {error}");
            }
            if let Ok(view) = state.view() {
                publish(app, &view);
            }
            notifier::announce(app, &finished, Moment::Live, state.hour12());
        }
        Err(error) => log::error!("could not save finished timers: {error}"),
    }
}

#[cfg(test)]
mod tests {
    use super::is_due;

    #[test]
    fn not_due_before_end_time() {
        assert!(!is_due(10_000, 9_999));
    }

    #[test]
    fn due_exactly_at_end_time() {
        assert!(is_due(10_000, 10_000));
    }

    #[test]
    fn due_when_end_time_passed_while_asleep() {
        assert!(is_due(10_000, 3_600_000));
    }
}
