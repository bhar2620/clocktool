//! The floating quick timer widget: a tiny round alarm clock, frameless, transparent and
//! always on top, opened and hidden from the tray (ADR 0025).
//! It is built the first time it is asked for, so nobody who never opens it pays for a second WebView.
use std::path::PathBuf;

use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

pub const LABEL: &str = "widget";
const WIDTH: f64 = 84.0;
const HEIGHT: f64 = 92.0;

/// The WebView2 profile folder every window of an isolated run shares (ADR 0021).
pub struct WebviewProfile(pub Option<PathBuf>);

/// Show the widget, or hide it when it is already showing.
pub fn toggle(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(LABEL) {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            reveal(&window);
        }
        return;
    }
    // Build off the event thread: building a window from inside an event handler can deadlock on Windows.
    let app = app.clone();
    std::thread::spawn(move || match build(&app) {
        Ok(window) => reveal(&window),
        Err(error) => log::error!("could not open the quick timer widget: {error}"),
    });
}

fn reveal(window: &WebviewWindow) {
    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_focus();
}

fn build(app: &AppHandle) -> tauri::Result<WebviewWindow> {
    let mut builder = WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("index.html".into()))
        .title("Quick timer")
        .inner_size(WIDTH, HEIGHT)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .always_on_top(true)
        .skip_taskbar(true);
    if let Some(profile) = app.state::<WebviewProfile>().0.clone() {
        builder = builder.data_directory(profile);
    }
    builder.build()
}
