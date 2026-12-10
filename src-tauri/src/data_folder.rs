//! Where ClockTool keeps its data (ADR 0012). Dev and test runs never touch real data.
use std::path::PathBuf;

use tauri::{AppHandle, Manager};

pub const OVERRIDE_VARIABLE: &str = "CLOCKTOOL_DATA_DIR";
const DEV_FOLDER: &str = "com.antarya.clocktool.dev";

/// `CLOCKTOOL_DATA_DIR` wins; otherwise release builds use the app data folder and
/// dev builds a sibling folder named after the dev identifier.
pub fn choose(override_folder: Option<String>, app_data: PathBuf, is_dev_build: bool) -> PathBuf {
    if let Some(folder) = override_folder.filter(|value| !value.trim().is_empty()) {
        return PathBuf::from(folder);
    }
    if is_dev_build {
        return app_data
            .parent()
            .map_or_else(|| app_data.join("dev"), |parent| parent.join(DEV_FOLDER));
    }
    app_data
}

/// Dev builds and runs with a data folder override are isolated: no single-instance lock
/// and their own WebView2 profile, so they never collide with an installed copy or with
/// another worktree's test run.
pub fn is_isolated(is_dev_build: bool, has_override: bool) -> bool {
    is_dev_build || has_override
}

/// The WebView2 profile folder for an isolated run, or None to keep the default.
pub fn webview_folder(folder: &std::path::Path, is_isolated: bool) -> Option<PathBuf> {
    is_isolated.then(|| folder.join("webview"))
}

pub fn has_override() -> bool {
    std::env::var(OVERRIDE_VARIABLE).is_ok_and(|value| !value.trim().is_empty())
}

pub fn resolve(app: &AppHandle) -> Result<PathBuf, String> {
    let app_data = app.path().app_data_dir().map_err(|error| error.to_string())?;
    Ok(choose(
        std::env::var(OVERRIDE_VARIABLE).ok(),
        app_data,
        cfg!(debug_assertions),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn app_data() -> PathBuf {
        PathBuf::from(r"C:\Users\someone\AppData\Roaming\com.antarya.clocktool")
    }

    #[test]
    fn override_wins() {
        let chosen = choose(Some(r"D:\scratch".into()), app_data(), false);
        assert_eq!(chosen, PathBuf::from(r"D:\scratch"));
    }

    #[test]
    fn blank_override_is_ignored() {
        assert_eq!(choose(Some("  ".into()), app_data(), false), app_data());
    }

    #[test]
    fn release_without_override_is_not_isolated() {
        assert!(!is_isolated(false, false));
        assert!(is_isolated(true, false));
        assert!(is_isolated(false, true));
    }

    #[test]
    fn isolated_runs_keep_the_webview_profile_in_the_data_folder() {
        let folder = PathBuf::from(r"D:\scratch");
        assert_eq!(webview_folder(&folder, true), Some(PathBuf::from(r"D:\scratch\webview")));
        assert_eq!(webview_folder(&folder, false), None);
    }

    #[test]
    fn dev_build_uses_dev_identifier_folder() {
        let chosen = choose(None, app_data(), true);
        assert_eq!(chosen, PathBuf::from(r"C:\Users\someone\AppData\Roaming\com.antarya.clocktool.dev"));
    }
}
