//! Timer rules. The core validates every command again; it never trusts the UI.
use crate::engine::is_due;
use crate::model::{Timer, TimerState};

pub const NAME_MAX_CHARACTERS: usize = 40;
pub const DURATION_MIN_MILLISECONDS: i64 = 1_000;
pub const DURATION_MAX_MILLISECONDS: i64 = (99 * 3_600 + 59 * 60 + 59) * 1_000;
/// The name a quick timer gets, since the quick timer box asks only for a duration.
pub const QUICK_TIMER_NAME: &str = "Quick timer";

pub fn validate_name(name: &str) -> Result<String, String> {
    let trimmed = name.trim();
    let length = trimmed.chars().count();
    if length == 0 {
        return Err("Give the timer a name.".into());
    }
    if length > NAME_MAX_CHARACTERS {
        return Err(format!("Keep the name to {NAME_MAX_CHARACTERS} characters."));
    }
    Ok(trimmed.to_string())
}

pub fn validate_duration(duration_milliseconds: i64) -> Result<i64, String> {
    if duration_milliseconds < DURATION_MIN_MILLISECONDS {
        return Err("Set a duration of at least 1 second.".into());
    }
    if duration_milliseconds > DURATION_MAX_MILLISECONDS {
        return Err("Set a duration of at most 99:59:59.".into());
    }
    Ok(duration_milliseconds)
}

pub fn create(id: String, name: &str, duration_milliseconds: i64) -> Result<Timer, String> {
    Ok(Timer {
        id,
        name: validate_name(name)?,
        duration_milliseconds: validate_duration(duration_milliseconds)?,
        state: TimerState::Idle,
    })
}

/// A quick timer: named for the user and already running, saved in one step.
pub fn create_quick(id: String, duration_milliseconds: i64, now: i64) -> Result<Timer, String> {
    let mut timer = create(id, QUICK_TIMER_NAME, duration_milliseconds)?;
    start(&mut timer, now)?;
    Ok(timer)
}

/// Start an idle or done timer from its full duration, or resume a paused one.
pub fn start(timer: &mut Timer, now: i64) -> Result<(), String> {
    let remaining = match timer.state {
        TimerState::Idle | TimerState::Done { .. } => timer.duration_milliseconds,
        TimerState::Paused { remaining_milliseconds } => remaining_milliseconds,
        TimerState::Running { .. } => return Err("That timer is already running.".into()),
    };
    timer.state = TimerState::Running { ends_at: now + remaining };
    Ok(())
}

pub fn pause(timer: &mut Timer, now: i64) -> Result<(), String> {
    let TimerState::Running { ends_at } = timer.state else {
        return Err("Only a running timer can be paused.".into());
    };
    timer.state = TimerState::Paused {
        remaining_milliseconds: (ends_at - now).max(0),
    };
    Ok(())
}

pub fn reset(timer: &mut Timer) {
    timer.state = TimerState::Idle;
}

/// Mark every running timer whose end time has passed as done, and return those timers.
/// The finish time is the end time itself, so a timer that ended while the app was closed
/// reports when it really ended.
pub fn collect_due(timers: &mut [Timer], now: i64) -> Vec<Timer> {
    let mut finished = Vec::new();
    for timer in timers.iter_mut() {
        if let TimerState::Running { ends_at } = timer.state
            && is_due(ends_at, now)
        {
            timer.state = TimerState::Done { finished_at: ends_at };
            finished.push(timer.clone());
        }
    }
    finished
}

pub fn find_mut<'a>(timers: &'a mut [Timer], id: &str) -> Result<&'a mut Timer, String> {
    timers
        .iter_mut()
        .find(|timer| timer.id == id)
        .ok_or_else(|| "That timer no longer exists.".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tea() -> Timer {
        create("t1".into(), "Tea", 240_000).unwrap()
    }

    #[test]
    fn rejects_empty_and_long_names() {
        assert!(validate_name("   ").is_err());
        assert!(validate_name(&"x".repeat(41)).is_err());
        assert_eq!(validate_name("  Tea ").unwrap(), "Tea");
        assert!(validate_name(&"é".repeat(40)).is_ok());
    }

    #[test]
    fn rejects_out_of_range_durations() {
        assert!(validate_duration(0).is_err());
        assert!(validate_duration(999).is_err());
        assert!(validate_duration(1_000).is_ok());
        assert!(validate_duration(DURATION_MAX_MILLISECONDS).is_ok());
        assert!(validate_duration(DURATION_MAX_MILLISECONDS + 1).is_err());
    }

    #[test]
    fn start_pause_resume_and_reset() {
        let mut timer = tea();
        start(&mut timer, 1_000).unwrap();
        assert_eq!(timer.state, TimerState::Running { ends_at: 241_000 });
        assert!(start(&mut timer, 2_000).is_err());

        pause(&mut timer, 61_000).unwrap();
        assert_eq!(timer.state, TimerState::Paused { remaining_milliseconds: 180_000 });
        assert!(pause(&mut timer, 62_000).is_err());

        start(&mut timer, 100_000).unwrap();
        assert_eq!(timer.state, TimerState::Running { ends_at: 280_000 });

        reset(&mut timer);
        assert_eq!(timer.state, TimerState::Idle);
    }

    #[test]
    fn quick_timer_is_named_and_already_running() {
        let timer = create_quick("q1".into(), 300_000, 1_000).unwrap();
        assert_eq!(timer.name, QUICK_TIMER_NAME);
        assert_eq!(timer.duration_milliseconds, 300_000);
        assert_eq!(timer.state, TimerState::Running { ends_at: 301_000 });
    }

    #[test]
    fn quick_timer_rejects_out_of_range_durations() {
        assert!(create_quick("q1".into(), 999, 0).is_err());
        assert!(create_quick("q1".into(), DURATION_MAX_MILLISECONDS + 1, 0).is_err());
    }

    #[test]
    fn done_timer_restarts_from_full_duration() {
        let mut timer = tea();
        timer.state = TimerState::Done { finished_at: 5 };
        start(&mut timer, 10).unwrap();
        assert_eq!(timer.state, TimerState::Running { ends_at: 240_010 });
    }

    #[test]
    fn collect_due_marks_only_expired_running_timers() {
        let mut timers = vec![tea(), tea(), tea()];
        timers[0].state = TimerState::Running { ends_at: 100 };
        timers[1].state = TimerState::Running { ends_at: 500 };
        timers[2].state = TimerState::Paused { remaining_milliseconds: 1 };

        let finished = collect_due(&mut timers, 100);
        assert_eq!(finished.len(), 1);
        assert_eq!(timers[0].state, TimerState::Done { finished_at: 100 });
        assert_eq!(timers[1].state, TimerState::Running { ends_at: 500 });
        assert!(collect_due(&mut timers, 100).is_empty());
    }

    #[test]
    fn collect_due_across_a_sleep_gap_reports_real_end_times() {
        let mut timers = vec![tea(), tea()];
        timers[0].state = TimerState::Running { ends_at: 1_000 };
        timers[1].state = TimerState::Running { ends_at: 1_000 };
        let finished = collect_due(&mut timers, 3_600_000);
        assert_eq!(finished.len(), 2);
        assert!(finished.iter().all(|timer| timer.state == TimerState::Done { finished_at: 1_000 }));
    }
}
