// Quick timer box: type a duration, press Enter, and a running "Quick timer" appears without a Start button press.
import { timerButton, timerRow, timerTime, waitForText } from "../helpers.js";

const quickInput = () => $('input[name="quick-timer"]');

describe("Quick timer box", () => {
  it("refuses text it cannot read and adds nothing", async () => {
    await quickInput().setValue("soon");
    await browser.keys("Enter");
    await expect($("span=Type a time like 5, 90s, 1h30m or 10:00.")).toBeDisplayed();
    await expect(timerRow("Quick timer")).not.toBeExisting();
  });

  it("starts on Enter and finishes on time", async () => {
    await quickInput().setValue("3s");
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
