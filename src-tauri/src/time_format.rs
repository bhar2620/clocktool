//! The Windows 12 or 24 hour setting (ADR 0016) and local time text for toasts.
use chrono::{Local, TimeZone};

/// A Windows short time pattern uses `H` for 24 hour time and `h` for 12 hour time.
pub fn is_twelve_hour(pattern: &str) -> bool {
    !pattern.contains('H')
}

#[cfg(windows)]
pub fn windows_uses_twelve_hour() -> bool {
    use windows_sys::Win32::Globalization::{GetLocaleInfoEx, LOCALE_SSHORTTIME};

    let mut buffer = [0u16; 80];
    let capacity = i32::try_from(buffer.len()).unwrap_or(0);
    // SAFETY: a null locale name means the user default; the buffer and its length match.
    let written = unsafe { GetLocaleInfoEx(std::ptr::null(), LOCALE_SSHORTTIME, buffer.as_mut_ptr(), capacity) };
    let Ok(length) = usize::try_from(written) else {
        return false;
    };
    if length == 0 {
        return false;
    }
    is_twelve_hour(&String::from_utf16_lossy(&buffer[..length - 1]))
}

#[cfg(not(windows))]
pub fn windows_uses_twelve_hour() -> bool {
    false
}

pub fn local_time_text(unix_milliseconds: i64, hour12: bool) -> String {
    let Some(moment) = Local.timestamp_millis_opt(unix_milliseconds).single() else {
        return String::new();
    };
    if hour12 {
        moment.format("%-I:%M %p").to_string()
    } else {
        moment.format("%H:%M").to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_twelve_and_twenty_four_hour_patterns() {
        assert!(is_twelve_hour("h:mm tt"));
        assert!(is_twelve_hour("hh:mm tt"));
        assert!(!is_twelve_hour("HH:mm"));
        assert!(!is_twelve_hour("H:mm"));
    }

    #[test]
    fn local_time_text_has_expected_shape() {
        let twelve = local_time_text(0, true);
        assert!(twelve.ends_with("AM") || twelve.ends_with("PM"));
        assert_eq!(local_time_text(0, false).len(), 5);
    }
}
