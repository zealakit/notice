import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createBanner } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

/** Let the next animation frame pass without relying on the (mocked) setTimeout. */
async function frames(count = 30): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

function dom() {
  const root = document.createElement("div");
  const title = document.createElement("strong");
  root.append(title);
  document.body.append(root);
  return { root, title };
}

test("a banner is a region with a label until a Title registers", () => {
  const elements = { root: document.createElement("div") };
  document.body.append(elements.root);
  const banner = createBanner({ elements, label: "Maintenance" });
  assert.equal(elements.root.getAttribute("role"), "region");
  assert.equal(elements.root.getAttribute("aria-label"), "Maintenance");
  assert.equal(elements.root.hasAttribute("data-notice-banner"), true);
  assert.equal(elements.root.hasAttribute("aria-labelledby"), false);
  banner.destroy();
});

test("with a Title the label gives way to aria-labelledby", () => {
  const elements = dom();
  const banner = createBanner({ elements, label: "Maintenance" });
  assert.equal(elements.root.hasAttribute("aria-label"), false);
  assert.equal(
    elements.root.getAttribute("aria-labelledby"),
    elements.title.id,
  );
  banner.destroy();
});

test("opening after mount announces the banner through the live region", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const elements = dom();
  elements.title.textContent = "Scheduled downtime";
  const banner = createBanner({ elements, defaultOpen: false });
  banner.open();
  await frames(); // the next animation frame; the announcer's 100 ms delay is mocked
  mock.timers.tick(100);
  mock.timers.tick(1);
  const polite = document.querySelector("[data-zealakit-announcer=polite]");
  assert.equal(polite?.textContent, "Scheduled downtime");
  mock.timers.tick(7000);
  banner.destroy();
});

test("a banner that starts open stays quiet", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const elements = dom();
  elements.title.textContent = "Welcome";
  const banner = createBanner({ elements });
  await frames();
  mock.timers.tick(100);
  mock.timers.tick(1);
  assert.equal(
    document.querySelector("[data-zealakit-announcer=polite]")?.textContent ??
      "",
    "",
  );
  banner.destroy();
});
