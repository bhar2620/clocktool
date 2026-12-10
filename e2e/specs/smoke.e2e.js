// Smoke test: the real app starts, is named ClockTool, and the UI reaches Rust.
// Phase 11 replaces this with the steel-thread path.
describe("ClockTool app", () => {
  it("opens a window titled ClockTool", async () => {
    await expect(browser).toHaveTitle("ClockTool");
  });

  it("gets a reply from the Rust side", async () => {
    await $("#greet-input").setValue("Antarya");
    await $("button[type=submit]").click();
    await expect($("main")).toHaveText(expect.stringContaining("Hello, Antarya!"));
  });
});
