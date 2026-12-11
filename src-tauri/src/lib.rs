pub mod alarm;
pub mod app_state;
pub mod clocks;
pub mod commands;
pub mod data_folder;
pub mod engine;
pub mod model;
pub mod notifier;
pub mod store;
pub mod time_format;
pub mod timers;
pub mod tray;
pub mod widget;

use tauri::{App, AppHandle, Manager, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};

use crate::app_state::AppState;
use crate::model::StoredData;
use crate::notifier::Moment;

/// Passed by the Windows Run entry, so a sign-in start stays in the tray.
pub const HIDDEN_ARGUMENT: &str = "--hidden";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() -> tauri::Result<()> {
    let mut builder = tauri::Builder::default();
    if !is_isolated() {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _arguments, _folder| tray::show_main(app)));
    }
    builder
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, Some(vec![HIDDEN_ARGUMENT])))
        .setup(|app| setup(app).map_err(Into::into))
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_state,
            commands::create_timer,
            commands::start_quick_timer,
            commands::stop_ringing,
            commands::delete_timer,
            commands::start_timer,
            commands::pause_timer,
            commands::reset_timer,
            commands::add_clock,
            commands::remove_clock,
            commands::restore_clock,
        ])
        .run(tauri::generate_context!())
}

fn setup(app: &mut App) -> Result<(), String> {
    let handle = app.handle().clone();
    let folder = data_folder::resolve(&handle)?;
    start_logging(&handle, &folder)?;
    log::info!("ClockTool {} using data folder {}", handle.package_info().version, folder.display());

    let now = engine::now();
    let path = store::file_path(&folder);
    let (mut data, outcome) = store::load(&path, now)?;
    if let store::LoadOutcome::Recovered(aside) = &outcome {
        log::warn!("unreadable data file moved to {}", aside.display());
    }
    let missed = timers::collect_due(&mut data.timers, now);
    set_up_autostart_once(&handle, &mut data);
    store::save(&path, &data)?;

    let hour12 = time_format::windows_uses_twelve_hour();
    app.manage(AppState::new(data, path, hour12));
    app.manage(widget::WebviewProfile(data_folder::webview_folder(&folder, is_isolated())));
    notifier::announce(&handle, &missed, Moment::WhileClosed, hour12);

    create_main_window(&handle, &folder).map_err(|error| error.to_string())?;
    tray::build(&handle).map_err(|error| error.to_string())?;
    engine::spawn(handle.clone());
    if !std::env::args().any(|argument| argument == HIDDEN_ARGUMENT) {
        tray::show_main(&handle);
    }
    Ok(())
}

fn is_isolated() -> bool {
    data_folder::is_isolated(cfg!(debug_assertions), data_folder::has_override())
}

/// The window is declared with `create: false` so an isolated run can give WebView2 its own
/// profile folder; sharing one with an installed copy makes the second WebView2 fail to start.
fn create_main_window(app: &AppHandle, folder: &std::path::Path) -> tauri::Result<()> {
    let Some(configuration) = app.config().app.windows.first() else {
        return Ok(());
    };
    let mut builder = tauri::WebviewWindowBuilder::from_config(app, configuration)?;
    if let Some(profile) = data_folder::webview_folder(folder, is_isolated()) {
        builder = builder.data_directory(profile);
    }
    builder.build().map(|_| ())
}

fn start_logging(app: &AppHandle, folder: &std::path::Path) -> Result<(), String> {
    let plugin = tauri_plugin_log::Builder::new()
        .clear_targets()
        .target(tauri_plugin_log::Target::new(tauri_plugin_log::TargetKind::Folder {
            path: folder.join("logs"),
            file_name: Some("clocktool".into()),
        }))
        .max_file_size(1_000_000)
        .rotation_strategy(tauri_plugin_log::RotationStrategy::KeepSome(5))
        .level(log::LevelFilter::Info)
        .build();
    app.plugin(plugin).map_err(|error| error.to_string())
}

/// Turn on Start with Windows the first time an installed copy runs. Dev builds and
/// runs with a data folder override never touch the Run key.
fn set_up_autostart_once(app: &AppHandle, data: &mut StoredData) {
    if data.settings.has_set_up_autostart || cfg!(debug_assertions) || data_folder::has_override() {
        return;
    }
    match app.autolaunch().enable() {
        Ok(()) => data.settings.has_set_up_autostart = true,
        Err(error) => log::error!("could not turn on Start with Windows: {error}"),
    }
}
