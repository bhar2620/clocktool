//! Reads and writes `clocktool.json` (ADR 0005, ADR 0019).
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use crate::model::{StoredData, SCHEMA_VERSION};

pub const FILE_NAME: &str = "clocktool.json";

/// What loading found, so the caller can log anything unusual.
#[derive(Debug, PartialEq, Eq)]
pub enum LoadOutcome {
    Loaded,
    Missing,
    /// The file could not be read; it was moved aside to this path.
    Recovered(PathBuf),
}

pub fn file_path(folder: &Path) -> PathBuf {
    folder.join(FILE_NAME)
}

/// Load saved data. A missing file starts empty. An unreadable file is renamed to
/// `clocktool.json.bad-<timestamp>` and the app starts empty instead of failing.
pub fn load(path: &Path, now: i64) -> Result<(StoredData, LoadOutcome), String> {
    let text = match fs::read_to_string(path) {
        Ok(text) => text,
        Err(error) if error.kind() == ErrorKind::NotFound => {
            return Ok((StoredData::default(), LoadOutcome::Missing))
        }
        Err(error) => return Err(format!("could not read {}: {error}", path.display())),
    };
    match serde_json::from_str::<StoredData>(&text) {
        Ok(mut data) => {
            data.schema_version = SCHEMA_VERSION;
            Ok((data, LoadOutcome::Loaded))
        }
        Err(_) => {
            let aside = path.with_file_name(format!("{FILE_NAME}.bad-{now}"));
            fs::rename(path, &aside)
                .map_err(|error| format!("could not move aside {}: {error}", path.display()))?;
            Ok((StoredData::default(), LoadOutcome::Recovered(aside)))
        }
    }
}

/// Save atomically: write a temporary file next to the real one, then rename over it,
/// so a crash mid-write never leaves a half-written file.
pub fn save(path: &Path, data: &StoredData) -> Result<(), String> {
    if let Some(folder) = path.parent() {
        fs::create_dir_all(folder)
            .map_err(|error| format!("could not create {}: {error}", folder.display()))?;
    }
    let text = serde_json::to_string_pretty(data).map_err(|error| error.to_string())?;
    let temporary = path.with_extension("json.tmp");
    fs::write(&temporary, text)
        .map_err(|error| format!("could not write {}: {error}", temporary.display()))?;
    fs::rename(&temporary, path).map_err(|error| format!("could not save {}: {error}", path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{Timer, TimerState};

    fn fresh_folder(name: &str) -> PathBuf {
        let folder = std::env::temp_dir().join(format!("clocktool-store-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        fs::create_dir_all(&folder).unwrap();
        folder
    }

    #[test]
    fn round_trip_save_and_load() {
        let path = file_path(&fresh_folder("round-trip"));
        let mut data = StoredData::default();
        data.timers.push(Timer {
            id: "t1".into(),
            name: "Tea".into(),
            duration_milliseconds: 240_000,
            state: TimerState::Running { ends_at: 9 },
        });
        save(&path, &data).unwrap();
        let (loaded, outcome) = load(&path, 0).unwrap();
        assert_eq!(outcome, LoadOutcome::Loaded);
        assert_eq!(loaded, data);
        assert!(fs::read_to_string(&path).unwrap().contains("\"schemaVersion\": 1"));
    }

    #[test]
    fn missing_file_starts_empty() {
        let path = file_path(&fresh_folder("missing"));
        let (loaded, outcome) = load(&path, 0).unwrap();
        assert_eq!(outcome, LoadOutcome::Missing);
        assert!(loaded.timers.is_empty());
    }

    #[test]
    fn corrupt_file_is_moved_aside_and_starts_empty() {
        let folder = fresh_folder("corrupt");
        let path = file_path(&folder);
        fs::write(&path, "{ not json").unwrap();
        let (loaded, outcome) = load(&path, 1234).unwrap();
        let aside = folder.join("clocktool.json.bad-1234");
        assert_eq!(outcome, LoadOutcome::Recovered(aside.clone()));
        assert!(loaded.clocks.is_empty());
        assert!(aside.exists());
        assert!(!path.exists());
    }
}
