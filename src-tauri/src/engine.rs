//! Timer engine. Timers are stored as wall clock end times in Unix milliseconds,
//! and the engine compares them with the system clock once a second (ADR 0006).

/// True when a running timer that ends at `ends_at_ms` should fire at `now_ms`.
pub fn is_due(ends_at_ms: i64, now_ms: i64) -> bool {
    now_ms >= ends_at_ms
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
