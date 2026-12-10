// Shared steps for the end-to-end specs. Each spec file runs in a fresh app with an empty data folder.

export function timerRow(name) {
  return $(`li[data-timer="${name}"]`);
}

export function timerTime(name) {
  return timerRow(name).$('[data-role="timer-time"]');
}

export function timerButton(name, label) {
  return timerRow(name).$(`button=${label}`);
}

export async function addTimer(name, { hours = "", minutes = "", seconds = "" } = {}) {
  await $("button=Add timer").click();
  await $('input[name="timer-name"]').setValue(name);
  await $('input[name="timer-hours"]').setValue(hours);
  await $('input[name="timer-minutes"]').setValue(minutes);
  await $('input[name="timer-seconds"]').setValue(seconds);
  await $("[role=dialog] button[type=submit]").click();
}

export function clockRow(label) {
  return $(`li[data-clock="${label}"]`);
}

export async function addClock(query, cityName) {
  await $("button=Add clock").click();
  await $('input[name="city-search"]').setValue(query);
  await $(`button[data-city="${cityName}"]`).click();
  await expect(clockRow(cityName)).toBeDisplayed();
}

/** Seconds shown in an m:ss or h:mm:ss countdown. */
export function secondsShown(text) {
  return text
    .split(":")
    .map(Number)
    .reduce((total, part) => total * 60 + part, 0);
}

export async function waitForText(element, pattern, timeout = 8000) {
  await browser.waitUntil(async () => pattern.test(await element.getText()), {
    timeout,
    interval: 100,
    timeoutMsg: `text never matched ${pattern}`,
  });
}

/** A button with this exact label inside the open dialog. */
export function dialogButton(label) {
  return $(`//*[@role='dialog']//button[normalize-space()='${label}']`);
}

/** A button with this exact label inside an element with the given role. */
export function buttonIn(role, label) {
  return $(`//*[@role='${role}']//button[normalize-space()='${label}']`);
}
