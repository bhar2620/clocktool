//! Data saved in `clocktool.json` and sent to the UI (ADR 0005, ADR 0006).
use serde::{Deserialize, Serialize};

pub const SCHEMA_VERSION: u32 = 1;

/// A timer's state. Running timers store only their wall-clock end time, so a
/// restart or a sleep never loses time (ADR 0006).
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum TimerState {
    Idle,
    Running { ends_at: i64 },
    Paused { remaining_milliseconds: i64 },
    Done { finished_at: i64 },
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Timer {
    pub id: String,
    pub name: String,
    pub duration_milliseconds: i64,
    pub state: TimerState,
}

/// A world clock keeps only its IANA zone and label; offset and weekday are computed live.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Clock {
    pub id: String,
    pub zone: String,
    pub label: String,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub has_set_up_autostart: bool,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct StoredData {
    pub schema_version: u32,
    pub timers: Vec<Timer>,
    pub clocks: Vec<Clock>,
    pub settings: Settings,
}

impl Default for StoredData {
    fn default() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            timers: Vec::new(),
            clocks: Vec::new(),
            settings: Settings::default(),
        }
    }
}

/// What the UI draws from: the saved data, the Windows 12 or 24 hour setting (ADR 0016)
/// and the ids of finished timers still ringing (ADR 0026).
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StateView {
    pub timers: Vec<Timer>,
    pub clocks: Vec<Clock>,
    pub hour12: bool,
    pub ringing: Vec<String>,
}

impl StateView {
    pub fn from_data(data: &StoredData, hour12: bool, ringing: Vec<String>) -> Self {
        Self {
            timers: data.timers.clone(),
            clocks: data.clocks.clone(),
            hour12,
            ringing,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn running_state_serializes_with_camel_case_fields() {
        let state = TimerState::Running { ends_at: 42 };
        let json = serde_json::to_string(&state).unwrap();
        assert_eq!(json, r#"{"kind":"running","endsAt":42}"#);
    }

    #[test]
    fn missing_fields_load_as_defaults() {
        let data: StoredData = serde_json::from_str(r#"{"schemaVersion":1}"#).unwrap();
        assert!(data.timers.is_empty());
        assert!(!data.settings.has_set_up_autostart);
    }
}
