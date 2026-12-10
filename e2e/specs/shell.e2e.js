// CT-001: the branded shell with both sections, their empty states and the footer.
const footerBrand = "A Product of Antarya Technologies";
const clocksTab = "//button[@role='tab' and normalize-space()='Clocks']";

describe("ClockTool shell", () => {
  it("opens a window titled ClockTool", async () => {
    await expect(browser).toHaveTitle("ClockTool");
  });

  it("shows both sections side by side when wide", async () => {
    await browser.setWindowSize(1120, 720);
    await expect($("h2=Timers")).toBeDisplayed();
    await expect($("h2=World clocks")).toBeDisplayed();
    await expect($("p=No timers yet")).toBeDisplayed();
    await expect($("p=No world clocks")).toBeDisplayed();
    await expect($("button=Add timer")).toBeDisplayed();
    await expect($("button=Add clock")).toBeDisplayed();
    await expect($("[role=tablist]")).not.toBeDisplayed();
  });

  it("shows the brand line and version in the footer", async () => {
    await expect($("footer")).toHaveText(expect.stringContaining(footerBrand));
    await expect($("footer")).toHaveText(expect.stringMatching(/v\d+\.\d+\.\d+/));
  });

  it("switches to tabs at the minimum window size", async () => {
    await browser.setWindowSize(380, 560);
    await expect($("[role=tablist]")).toBeDisplayed();
    await expect($("h2=Timers")).toBeDisplayed();
    await expect($("h2=World clocks")).not.toBeDisplayed();

    await $(clocksTab).click();
    await expect($("h2=World clocks")).toBeDisplayed();
    await expect($("h2=Timers")).not.toBeDisplayed();
    await expect($(clocksTab)).toHaveAttribute("aria-selected", "true");
  });
});
