//! Commands the UI calls. Each one validates its input again and returns the new state.
use tauri::{AppHandle, State};

use crate::app_state::AppState;
use crate::clocks;
use crate::engine::{now, publish, stop_ringing as stop_alarm};
use crate::model::{Clock, StateView, StoredData};
use crate::timers;

type CommandResult = Result<StateView, String>;

fn apply(app: &AppHandle, state: &AppState, change: impl FnOnce(&mut StoredData) -> Result<(), String>) -> CommandResult {
    let ((), view) = state.update(change)?;
    publish(app, &view);
    Ok(view)
}

#[tauri::command]
pub fn get_state(state: State<'_, AppState>) -> CommandResult {
    state.view()
}

#[tauri::command]
pub fn create_timer(app: AppHandle, state: State<'_, AppState>, name: String, duration_milliseconds: i64) -> CommandResult {
    let timer = timers::create(state.next_id("timer"), &name, duration_milliseconds)?;
    apply(&app, &state, |data| {
        data.timers.push(timer);
        Ok(())
    })
}

/// Create a timer named for the user and start it at once, in one save.
#[tauri::command]
pub fn start_quick_timer(app: AppHandle, state: State<'_, AppState>, duration_milliseconds: i64) -> CommandResult {
    let timer = timers::create_quick(state.next_id("timer"), duration_milliseconds, now())?;
    apply(&app, &state, |data| {
        data.timers.push(timer);
        Ok(())
    })
}

/// Stop one ringing timer, or every ringing timer when `id` is None (ADR 0026).
#[tauri::command]
pub fn stop_ringing(app: AppHandle, id: Option<String>) -> CommandResult {
    stop_alarm(&app, id.as_deref())
}

#[tauri::command]
pub fn delete_timer(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult {
    state.with_alarm(|alarm| alarm.stop(Some(&id)))?;
    apply(&app, &state, |data| {
        let before = data.timers.len();
        data.timers.retain(|timer| timer.id != id);
        if data.timers.len() == before {
            return Err("That timer no longer exists.".into());
        }
        Ok(())
    })
}

#[tauri::command]
pub fn start_timer(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult {
    state.with_alarm(|alarm| alarm.stop(Some(&id)))?;
    apply(&app, &state, |data| timers::start(timers::find_mut(&mut data.timers, &id)?, now()))
}

#[tauri::command]
pub fn pause_timer(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult {
    apply(&app, &state, |data| timers::pause(timers::find_mut(&mut data.timers, &id)?, now()))
}

#[tauri::command]
pub fn reset_timer(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult {
    state.with_alarm(|alarm| alarm.stop(Some(&id)))?;
    apply(&app, &state, |data| {
        timers::reset(timers::find_mut(&mut data.timers, &id)?);
        Ok(())
    })
}

#[tauri::command]
pub fn add_clock(app: AppHandle, state: State<'_, AppState>, zone: String, label: String) -> CommandResult {
    let clock = clocks::create(state.next_id("clock"), &zone, &label)?;
    apply(&app, &state, |data| {
        data.clocks.push(clock);
        Ok(())
    })
}

#[tauri::command]
pub fn remove_clock(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult {
    apply(&app, &state, |data| clocks::remove(&mut data.clocks, &id))
}

#[tauri::command]
pub fn restore_clock(app: AppHandle, state: State<'_, AppState>, clock: Clock, index: usize) -> CommandResult {
    apply(&app, &state, |data| clocks::restore(&mut data.clocks, clock, index))
}
