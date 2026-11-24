import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import {
  createDismissibleController,
  createRegionController,
  createToastStore,
} from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

async function frames(count = 30): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}
const text = (politeness: string) =>
  document.querySelector(`[data-zealakit-announcer=${politeness}]`)
    ?.textContent ?? "";

// Regression: the default announcer used to receive the politeness string where it
// expects `{ politeness }`, so errors were read through the polite live region.
test("an error toast is announced through the assertive live region by default", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const store = createToastStore<string>({ duration: 60_000 });
  const controller = createRegionController({ store: store as never });
  const region = document.createElement("section");
  document.body.append(region);
  controller.getRegionProps().ref?.(region);

  store.add({ id: "ok", title: "Saved" });
  store.add({ id: "bad", title: "Failed", intent: "error" });
  for (const id of ["ok", "bad"]) {
    const root = document.createElement("li");
    document.body.append(root);
    controller.registerToast(id, root);
  }
  await frames();
  mock.timers.tick(100);
  mock.timers.tick(1);
  mock.timers.tick(1);

  assert.equal(text("assertive"), "Failed");
  assert.equal(text("polite"), "Saved");
  mock.timers.tick(7000);
  controller.destroy();
});

test("a banner with an assertive intent announces assertively by default", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const controller = createDismissibleController({
    kind: "banner",
    defaultOpen: false,
    intent: "error",
    label: "Outage",
  });
  controller.getRootProps().ref?.(document.createElement("div"));
  controller.open();
  await frames();
  mock.timers.tick(100);
  mock.timers.tick(1);
  mock.timers.tick(1);
  assert.equal(text("assertive"), "Outage");
  assert.equal(text("polite"), "");
  mock.timers.tick(7000);
  controller.destroy();
});
