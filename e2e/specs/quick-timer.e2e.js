// Quick timer box: type a duration, press Enter, and a running "Quick timer" appears without a Start button press.
import { timerButton, timerRow, timerTime, waitForText } from "../helpers.js";

const quickInput = () => $('input[name="quick-timer"]');

/**
 * Replace the box's text with real keystrokes. WebDriver's clear skips the input event, so React
 * keeps the old text and writes it back on its next render: on a slow runner "soon" then "3s"
 * became "soon3s".
 */
async function typeInQuickBox(text) {
  await quickInput().click();
  await browser.keys(["Control", "a"]);
  await browser.keys("Backspace");
  await quickInput().addValue(text);
  await expect(quickInput()).toHaveValue(text);
}

describe("Quick timer box", () => {
  it("refuses text it cannot read and adds nothing", async () => {
    await typeInQuickBox("soon");
    await browser.keys("Enter");
    await expect($("span=Type a time like 5, 90s, 1h30m or 10:00.")).toBeDisplayed();
    await expect(timerRow("Quick timer")).not.toBeExisting();
  });

  it("starts on Enter and finishes on time", async () => {
    await typeInQuickBox("3s");
    const startedAt = Date.now();
    await browser.keys("Enter");
    await expect(timerButton("Quick timer", "Pause")).toBeDisplayed();
    await expect(quickInput()).toHaveValue("");
    await waitForText(timerTime("Quick timer"), /^Done at /u, 6000);
    expect(Date.now() - startedAt).toBeLessThan(4500);
  });

  it("stops ringing when Reset is pressed", async () => {
    await expect(timerButton("Quick timer", "Stop")).toBeDisplayed();
    await $('button[aria-label="Reset Quick timer"]').click();
    await expect(timerButton("Quick timer", "Start")).toBeDisplayed();
    await timerButton("Quick timer", "Start").click();
    await waitForText(timerTime("Quick timer"), /^Done at /u, 5000);
    await timerButton("Quick timer", "Stop").click();
  });

  it("keeps the finished quick timer in the list", async () => {
    await browser.refresh();
    await expect(timerTime("Quick timer")).toHaveText(/^Done at /u);
  });
});
