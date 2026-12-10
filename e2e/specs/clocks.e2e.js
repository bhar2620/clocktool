// CT-007 and CT-008: search for cities, add and remove world clocks, Undo, and About.
import { addClock, buttonIn, clockRow, dialogButton } from "../helpers.js";

describe("World clocks", () => {
  it("shows your own time", async () => {
    await expect($('[data-role="your-time"]')).toHaveText(expect.stringMatching(/^\d{1,2}:\d{2}$/u));
  });

  it("adds Tokyo by search with a live time and offset that persist", async () => {
    await addClock("tok", "Tokyo");
    const row = clockRow("Tokyo");
    await expect(row.$('[data-role="clock-time"]')).toHaveText(expect.stringMatching(/^\d{1,2}:\d{2}$/u));
    await expect(row.$('[data-role="clock-offset"]')).toHaveText(expect.stringMatching(/^(Same time|[+−]\d+h( \d+m)?|[+−]\d+m)$/u));
    await browser.refresh();
    await expect(clockRow("Tokyo")).toBeDisplayed();
  });

  it("shows No city found for an unknown name", async () => {
    await $("button=Add clock").click();
    await $('input[name="city-search"]').setValue("zzq");
    await expect($("p*=No city found")).toBeDisplayed();
    await dialogButton("Cancel").click();
  });

  it("removes a clock and puts it back with Undo", async () => {
    await addClock("london", "London");
    const labels = async () => $$("li[data-clock]").map((item) => item.getAttribute("data-clock"));
    expect(await labels()).toEqual(["Tokyo", "London"]);

    await $('button[aria-label="Remove Tokyo"]').click();
    await expect(clockRow("Tokyo")).not.toBeExisting();
    await buttonIn("status", "Undo").click();
    await expect(clockRow("Tokyo")).toBeDisplayed();
    expect(await labels()).toEqual(["Tokyo", "London"]);
  });

  it("lets the Undo offer expire after 5 seconds", async () => {
    await $('button[aria-label="Remove London"]').click();
    await expect($("[role=status]")).toBeDisplayed();
    await browser.pause(5500);
    await expect($("[role=status]")).not.toBeExisting();
    await expect(clockRow("London")).not.toBeExisting();
  });

  it("opens About with the brand and data credit", async () => {
    await $("//header//button[normalize-space()='About']").click();
    await expect($("[role=dialog]")).toHaveText(expect.stringContaining("A Product of Antarya Technologies"));
    await expect($("[role=dialog]")).toHaveText(expect.stringContaining("City data from GeoNames, CC BY 4.0."));
    await dialogButton("Close").click();
  });
});
