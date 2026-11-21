import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { afterEach, test } from "node:test";
import {
  createAlert,
  createBanner,
  createToastRegion,
  createToastStore,
} from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

const require = createRequire(import.meta.url);
const axe = require("axe-core") as typeof import("axe-core");

afterEach(resetDom);

/** Violations a screen-reader user would hit (BRD §6: zero critical or serious). */
async function blocking(): Promise<string[]> {
  const results = await axe.run(document, {
    resultTypes: ["violations"],
    // happy-dom has no layout or styles, so colour and landmark-coverage rules are
    // meaningless here; the bare test page also has no <title> or lang (page-level, not ours).
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
      "document-title": { enabled: false },
      "html-has-lang": { enabled: false },
    },
  });
  return results.violations
    .filter((v) => v.impact === "critical" || v.impact === "serious")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`);
}

test("a managed toast region has no critical or serious axe violations", async () => {
  document.body.innerHTML = "<main><h1>App</h1></main>";
  const store = createToastStore<string>();
  const container = document.createElement("div");
  document.body.append(container);
  const region = createToastRegion({ store: store as never, container });
  store.add({
    id: "a",
    title: "Saved",
    description: "Your changes are live",
    action: { label: "Undo", altText: "Undo the save" },
  });
  store.add({
    id: "b",
    title: "Heads up",
    intent: "warning",
    dismissible: false,
  });
  assert.deepEqual(await blocking(), []);
  region.destroy();
});

test("an alert and a banner have no critical or serious axe violations", async () => {
  document.body.innerHTML = `
    <main><h1>App</h1>
      <div id="alert"><strong>Heads up</strong><p>Check the form</p><button type="button">x</button></div>
      <div id="banner"><strong>Maintenance tonight</strong><button type="button">x</button></div>
    </main>`;
  const q = (s: string) => document.querySelector(s) as HTMLElement;
  const alert = createAlert({
    intent: "error",
    elements: {
      root: q("#alert"),
      title: q("#alert strong"),
      description: q("#alert p"),
      close: q("#alert button"),
    },
  });
  const banner = createBanner({
    elements: {
      root: q("#banner"),
      title: q("#banner strong"),
      close: q("#banner button"),
    },
  });
  assert.deepEqual(await blocking(), []);
  alert.destroy();
  banner.destroy();
});
