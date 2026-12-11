// CT-006: timers survive quitting and relaunching with the same data folder.
// reloadSession ends the app and starts it again through tauri-driver.
import { addTimer, secondsShown, timerButton, timerTime, waitForText } from "../helpers.js";

describe("After a restart", () => {
  it("keeps a running timer counting from its end time", async () => {
    await addTimer("Laundry", { minutes: "1" });
    await timerButton("Laundry", "Start").click();
    await addTimer("Bread", { minutes: "5" });
    await timerButton("Bread", "Start").click();
    await browser.pause(1200);
    await timerButton("Bread", "Pause").click();
    const pausedBread = await timerTime("Bread").getText();
    await addTimer("Kettle", { seconds: "2" });
    // Started last, so it ends while the app is closed.
    await timerButton("Kettle", "Start").click();
    // The Pause button appears only after the core has saved the start, so
    // quitting before it shows can lose the start on a slow machine.
    await timerButton("Kettle", "Pause").waitForDisplayed();

    // Quit the app, keep it closed past Kettle's end time, then launch it again.
    await browser.deleteSession();
    await new Promise((resolve) => setTimeout(resolve, 4000));
    await browser.reloadSession();

    const laundry = secondsShown(await timerTime("Laundry").getText());
    expect(laundry).toBeLessThanOrEqual(56);
    expect(laundry).toBeGreaterThan(30);
    await expect(timerButton("Laundry", "Pause")).toBeDisplayed();
    await waitForText(timerTime("Kettle"), /^Done at /u, 3000);
    // Ended while closed: it chimed once at launch and does not keep ringing (ADR 0026).
    await expect(timerButton("Kettle", "Start")).toBeDisplayed();
    await expect(timerTime("Bread")).toHaveText(pausedBread);
    await expect(timerButton("Bread", "Resume")).toBeDisplayed();
  });
});
