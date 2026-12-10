//! World clock rules: a clock is an IANA zone plus a label.
use std::str::FromStr;

use crate::model::Clock;

pub const LABEL_MAX_CHARACTERS: usize = 60;

pub fn validate_zone(zone: &str) -> Result<String, String> {
    chrono_tz::Tz::from_str(zone)
        .map(|_| zone.to_string())
        .map_err(|_| format!("{zone} is not a known time zone."))
}

pub fn validate_label(label: &str) -> Result<String, String> {
    let trimmed = label.trim();
    let length = trimmed.chars().count();
    if length == 0 || length > LABEL_MAX_CHARACTERS {
        return Err(format!("Use a label of 1 to {LABEL_MAX_CHARACTERS} characters."));
    }
    Ok(trimmed.to_string())
}

pub fn create(id: String, zone: &str, label: &str) -> Result<Clock, String> {
    Ok(Clock {
        id,
        zone: validate_zone(zone)?,
        label: validate_label(label)?,
    })
}

pub fn remove(clocks: &mut Vec<Clock>, id: &str) -> Result<(), String> {
    let index = clocks
        .iter()
        .position(|clock| clock.id == id)
        .ok_or_else(|| "That clock no longer exists.".to_string())?;
    clocks.remove(index);
    Ok(())
}

/// Put a removed clock back for Undo, at its old position or at the end if the list shrank.
pub fn restore(clocks: &mut Vec<Clock>, clock: Clock, index: usize) -> Result<(), String> {
    if clocks.iter().any(|existing| existing.id == clock.id) {
        return Err("That clock is already in the list.".into());
    }
    let checked = create(clock.id, &clock.zone, &clock.label)?;
    clocks.insert(index.min(clocks.len()), checked);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_iana_zones_and_rejects_others() {
        assert!(validate_zone("Asia/Tokyo").is_ok());
        assert!(validate_zone("America/Sao_Paulo").is_ok());
        assert!(validate_zone("Mars/Olympus").is_err());
        assert!(validate_zone("").is_err());
    }

    #[test]
    fn remove_and_restore_keep_position() {
        let mut clocks = vec![
            create("a".into(), "Europe/London", "London").unwrap(),
            create("b".into(), "Asia/Tokyo", "Tokyo").unwrap(),
            create("c".into(), "Asia/Kolkata", "Mumbai").unwrap(),
        ];
        let removed = clocks[1].clone();
        remove(&mut clocks, "b").unwrap();
        assert_eq!(clocks.len(), 2);
        restore(&mut clocks, removed.clone(), 1).unwrap();
        assert_eq!(clocks[1].id, "b");
        assert!(restore(&mut clocks, removed, 1).is_err());
    }

    #[test]
    fn restore_past_the_end_appends() {
        let mut clocks = Vec::new();
        let clock = create("a".into(), "Europe/Paris", "Paris").unwrap();
        restore(&mut clocks, clock, 9).unwrap();
        assert_eq!(clocks.len(), 1);
    }
}
