import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { Alert, Banner, createToastStore, ToastRegion } from "../dist/index.js";

const require = createRequire(import.meta.url);
const axe = require("axe-core") as typeof import("axe-core");

afterEach(cleanup);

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

test("toast region, alert and banner have no critical or serious axe violations", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  render(
    h(
      "main",
      null,
      h("h1", null, "App"),
      h(
        Alert.Root,
        { intent: "error" },
        h(Alert.Title, null, "Heads up"),
        h(Alert.Description, null, "Check the form"),
        h(Alert.Close),
      ),
      h(
        Banner.Root,
        { label: "Maintenance" },
        h(Banner.Title, null, "Tonight"),
        h(Banner.Close),
      ),
      h(ToastRegion, { store } as never),
    ),
  );
  act(() => {
    store.add({
      id: "a",
      title: "Saved",
      description: "Live",
      action: { label: "Undo", altText: "Undo the save" },
    } as never);
    store.add({
      id: "b",
      title: "Heads up",
      intent: "warning",
      dismissible: false,
    } as never);
  });
  assert.deepEqual(await blocking(), []);
});
