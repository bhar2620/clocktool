//! The tray icon and its menu. Quit lives here, because closing only hides (ADR 0013).
use tauri::menu::{CheckMenuItem, Menu, MenuEvent, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, Wry};
use tauri_plugin_autostart::ManagerExt;

pub const SHOW_ABOUT_EVENT: &str = "show-about";
const STOP_ALARM_ITEM: &str = "stop-alarm";

/// The tray's "Stop alarm" item, enabled only while a finished timer rings (ADR 0026).
struct StopAlarmItem(MenuItem<Wry>);

pub fn show_ringing(app: &AppHandle, is_ringing: bool) {
    if let Some(item) = app.try_state::<StopAlarmItem>() {
        let _ = item.0.set_enabled(is_ringing);
    }
}
const AUTOSTART_ITEM: &str = "autostart";

pub fn show_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

pub fn build(app: &AppHandle) -> tauri::Result<()> {
    let is_autostart_on = app.autolaunch().is_enabled().unwrap_or(false);
    let open = MenuItem::with_id(app, "open", "Open ClockTool", true, None::<&str>)?;
    let stop_alarm = MenuItem::with_id(app, STOP_ALARM_ITEM, "Stop alarm", false, None::<&str>)?;
    let widget = MenuItem::with_id(app, "widget", "Quick timer widget", true, None::<&str>)?;
    let autostart = CheckMenuItem::with_id(app, AUTOSTART_ITEM, "Start with Windows", true, is_autostart_on, None::<&str>)?;
    let about = MenuItem::with_id(app, "about", "About ClockTool", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "Quit ClockTool", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&stop_alarm, &open, &widget, &autostart, &about, &separator, &quit])?;

    let mut builder = TrayIconBuilder::with_id("main")
        .tooltip("ClockTool")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(move |app, event| on_menu(app, &event, &autostart))
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                show_main(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)?;
    app.manage(StopAlarmItem(stop_alarm));
    Ok(())
}

fn on_menu(app: &AppHandle, event: &MenuEvent, autostart: &CheckMenuItem<Wry>) {
    match event.id().as_ref() {
        "open" => show_main(app),
        STOP_ALARM_ITEM => {
            if let Err(error) = crate::engine::stop_ringing(app, None) {
                log::error!("could not stop the alarm: {error}");
            }
        }
        "widget" => crate::widget::toggle(app),
        AUTOSTART_ITEM => toggle_autostart(app, autostart),
        "about" => {
            show_main(app);
            let _ = app.emit(SHOW_ABOUT_EVENT, ());
        }
        "quit" => app.exit(0),
        _ => {}
    }
}

fn toggle_autostart(app: &AppHandle, item: &CheckMenuItem<Wry>) {
    let manager = app.autolaunch();
    let is_on = manager.is_enabled().unwrap_or(false);
    let outcome = if is_on { manager.disable() } else { manager.enable() };
    if let Err(error) = outcome {
        log::error!("could not change Start with Windows: {error}");
    }
    let _ = item.set_checked(manager.is_enabled().unwrap_or(is_on));
}
