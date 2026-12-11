// CT-003, CT-004 and CT-005: add, delete, run and finish named timers in the real app.
import { addTimer, dialogButton, secondsShown, timerButton, timerRow, timerTime, waitForText } from "../helpers.js";

describe("Named timers", () => {
  it("adds a timer that stays after a reload", async () => {
    await addTimer("Tea", { minutes: "4" });
    await expect(timerTime("Tea")).toHaveText("4:00");
    await expect(timerButton("Tea", "Start")).toBeDisplayed();
    await browser.refresh();
    await expect(timerTime("Tea")).toHaveText("4:00");
  });

  it("refuses a zero duration and adds nothing", async () => {
    await $("button=Add timer").click();
    await $('input[name="timer-name"]').setValue("Nothing");
    await $("[role=dialog] button[type=submit]").click();
    await expect($("span=Set a duration of at least 1 second.")).toBeDisplayed();
    await dialogButton("Cancel").click();
    await expect(timerRow("Nothing")).not.toBeExisting();
  });

  it("deletes only after confirming", async () => {
    await $('button[aria-label="Delete Tea"]').click();
    await dialogButton("Keep").click();
    await expect(timerRow("Tea")).toBeDisplayed();
    await $('button[aria-label="Delete Tea"]').click();
    await dialogButton("Delete").click();
    await expect(timerRow("Tea")).not.toBeExisting();
  });

  it("counts down, pauses and resumes", async () => {
    await addTimer("Eggs", { seconds: "30" });
    await timerButton("Eggs", "Start").click();
    await browser.pause(2200);
    const running = secondsShown(await timerTime("Eggs").getText());
    expect(running).toBeGreaterThanOrEqual(27);
    expect(running).toBeLessThanOrEqual(28);

    await timerButton("Eggs", "Pause").click();
    const paused = await timerTime("Eggs").getText();
    await browser.pause(2000);
    await expect(timerTime("Eggs")).toHaveText(paused);

    await timerButton("Eggs", "Resume").click();
    await browser.pause(1500);
    expect(secondsShown(await timerTime("Eggs").getText())).toBeLessThan(secondsShown(paused));
  });

  it("runs two timers at once", async () => {
    await addTimer("Pasta", { minutes: "10" });
    await timerButton("Pasta", "Start").click();
    await browser.pause(1200);
    const eggs = secondsShown(await timerTime("Eggs").getText());
    const pasta = secondsShown(await timerTime("Pasta").getText());
    expect(eggs).toBeLessThan(30);
    expect(pasta).toBeGreaterThan(590);
    await timerButton("Pasta", "Pause").click();
  });

  it("finishes on time and shows when it was done", async () => {
    await addTimer("Quick", { seconds: "3" });
    const startedAt = Date.now();
    await timerButton("Quick", "Start").click();
    await waitForText(timerTime("Quick"), /^Done at /u, 6000);
    expect(Date.now() - startedAt).toBeLessThan(4500);
    await expect($('button[aria-label="Reset Quick"]')).toBeDisplayed();
  });

  it("keeps ringing until Stop, then offers Start again", async () => {
    await expect(timerButton("Quick", "Stop")).toBeDisplayed();
    await browser.pause(3500);
    await expect(timerButton("Quick", "Stop")).toBeDisplayed();
    await timerButton("Quick", "Stop").click();
    await expect(timerButton("Quick", "Start")).toBeDisplayed();
    await expect(timerTime("Quick")).toHaveText(/^Done at /u);
  });

  it("resets a finished timer to its full duration", async () => {
    await $('button[aria-label="Reset Quick"]').click();
    await expect(timerTime("Quick")).toHaveText("0:03");
  });
});
