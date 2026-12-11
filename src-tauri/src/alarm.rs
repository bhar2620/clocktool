//! Which finished timers are still ringing (ADR 0026). A timer that ends while ClockTool runs
//! repeats its chime until someone stops it, or for 10 minutes at most. Kept in memory only:
//! a timer found finished at launch chimes once and does not ring.
use std::collections::BTreeMap;

pub const RING_FOR_MILLISECONDS: i64 = 10 * 60 * 1_000;
/// The chime lasts 1.4 seconds, so this leaves a short pause between rings.
pub const REPEAT_EVERY_MILLISECONDS: i64 = 3_000;

#[derive(Debug, Default)]
pub struct Alarm {
    /// Ringing timer ids, each with when it started ringing.
    ringing: BTreeMap<String, i64>,
    last_chime_at: Option<i64>,
}

impl Alarm {
    pub fn start(&mut self, ids: impl IntoIterator<Item = String>, now: i64) {
        let before = self.ringing.len();
        for id in ids {
            self.ringing.insert(id, now);
        }
        if self.ringing.len() > before {
            self.last_chime_at = None;
        }
    }

    /// Stop one timer's ringing, or every timer's when `id` is None. True when something stopped.
    pub fn stop(&mut self, id: Option<&str>) -> bool {
        let before = self.ringing.len();
        match id {
            Some(id) => {
                self.ringing.remove(id);
            }
            None => self.ringing.clear(),
        }
        self.ringing.len() != before
    }

    /// Drop timers that have rung for the full 10 minutes. True when something stopped.
    pub fn expire(&mut self, now: i64) -> bool {
        let before = self.ringing.len();
        self.ringing.retain(|_, started| now - *started < RING_FOR_MILLISECONDS);
        self.ringing.len() != before
    }

    /// Whether to play the chime now, and if so, note that it played.
    pub fn take_chime(&mut self, now: i64) -> bool {
        if self.ringing.is_empty() {
            return false;
        }
        let is_time = self.last_chime_at.is_none_or(|last| now - last >= REPEAT_EVERY_MILLISECONDS);
        if is_time {
            self.last_chime_at = Some(now);
        }
        is_time
    }

    pub fn ids(&self) -> Vec<String> {
        self.ringing.keys().cloned().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ringing(ids: &[&str], now: i64) -> Alarm {
        let mut alarm = Alarm::default();
        alarm.start(ids.iter().map(|id| (*id).to_string()), now);
        alarm
    }

    #[test]
    fn chimes_at_once_then_every_three_seconds() {
        let mut alarm = ringing(&["tea"], 0);
        assert!(alarm.take_chime(0));
        assert!(!alarm.take_chime(1_000));
        assert!(!alarm.take_chime(2_999));
        assert!(alarm.take_chime(3_000));
        assert!(alarm.take_chime(6_000));
    }

    #[test]
    fn silent_when_nothing_rings() {
        let mut alarm = Alarm::default();
        assert!(!alarm.take_chime(0));
        assert!(alarm.ids().is_empty());
    }

    #[test]
    fn a_new_timer_ending_chimes_straight_away() {
        let mut alarm = ringing(&["tea"], 0);
        assert!(alarm.take_chime(0));
        alarm.start(["eggs".to_string()], 1_000);
        assert!(alarm.take_chime(1_000));
    }

    #[test]
    fn stops_one_or_all() {
        let mut alarm = ringing(&["tea", "eggs"], 0);
        assert!(alarm.stop(Some("tea")));
        assert_eq!(alarm.ids(), vec!["eggs".to_string()]);
        assert!(!alarm.stop(Some("tea")));
        assert!(alarm.stop(None));
        assert!(!alarm.take_chime(10_000));
    }

    #[test]
    fn gives_up_after_ten_minutes() {
        let mut alarm = ringing(&["tea"], 0);
        assert!(!alarm.expire(RING_FOR_MILLISECONDS - 1));
        assert!(alarm.expire(RING_FOR_MILLISECONDS));
        assert!(alarm.ids().is_empty());
        assert!(!alarm.take_chime(RING_FOR_MILLISECONDS));
    }
}
