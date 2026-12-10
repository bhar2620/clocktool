//! The one copy of ClockTool's data in memory, saved after every change.
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Mutex, MutexGuard};

use crate::model::{StateView, StoredData};
use crate::store;

pub struct AppState {
    data: Mutex<StoredData>,
    path: PathBuf,
    hour12: bool,
    counter: AtomicU64,
}

impl AppState {
    pub fn new(data: StoredData, path: PathBuf, hour12: bool) -> Self {
        Self {
            data: Mutex::new(data),
            path,
            hour12,
            counter: AtomicU64::new(0),
        }
    }

    pub fn hour12(&self) -> bool {
        self.hour12
    }

    fn lock(&self) -> Result<MutexGuard<'_, StoredData>, String> {
        self.data.lock().map_err(|_| "ClockTool's data is unavailable.".to_string())
    }

    pub fn view(&self) -> Result<StateView, String> {
        let guard = self.lock()?;
        Ok(StateView::from_data(&guard, self.hour12))
    }

    pub fn read<T>(&self, look: impl FnOnce(&StoredData) -> T) -> Result<T, String> {
        let guard = self.lock()?;
        Ok(look(&guard))
    }

    /// Apply a change to a copy, save the copy, and only then keep it, so a failed
    /// save never leaves memory and disk disagreeing.
    pub fn update<T>(&self, change: impl FnOnce(&mut StoredData) -> Result<T, String>) -> Result<(T, StateView), String> {
        let mut guard = self.lock()?;
        let mut next = guard.clone();
        let result = change(&mut next)?;
        store::save(&self.path, &next)?;
        *guard = next;
        Ok((result, StateView::from_data(&guard, self.hour12)))
    }

    pub fn next_id(&self, prefix: &str) -> String {
        let count = self.counter.fetch_add(1, Ordering::Relaxed);
        format!("{prefix}-{:x}-{count}", chrono::Utc::now().timestamp_millis())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::Clock;

    fn state(name: &str) -> AppState {
        let folder = std::env::temp_dir().join(format!("clocktool-state-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&folder);
        AppState::new(StoredData::default(), store::file_path(&folder), false)
    }

    #[test]
    fn failed_change_leaves_data_untouched() {
        let state = state("failed");
        let outcome = state.update(|data| {
            data.clocks.push(Clock { id: "a".into(), zone: "Asia/Tokyo".into(), label: "Tokyo".into() });
            Err::<(), String>("rejected".into())
        });
        assert!(outcome.is_err());
        assert!(state.view().unwrap().clocks.is_empty());
    }

    #[test]
    fn successful_change_is_saved() {
        let state = state("saved");
        state
            .update(|data| {
                data.clocks.push(Clock { id: "a".into(), zone: "Asia/Tokyo".into(), label: "Tokyo".into() });
                Ok(())
            })
            .unwrap();
        let (loaded, _) = store::load(&state.path, 0).unwrap();
        assert_eq!(loaded.clocks.len(), 1);
    }

    #[test]
    fn ids_are_unique() {
        let state = state("ids");
        assert_ne!(state.next_id("timer"), state.next_id("timer"));
    }
}
