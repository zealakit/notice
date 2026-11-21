import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { afterEach, test } from "node:test";
import { h } from "vue";
import { Alert, Banner, createToastStore, ToastRegion } from "../dist/index.js";
import { cleanup, mountAttached, settle } from "./support/mount.ts";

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
  mountAttached({
    render: () =>
      h("main", [
        h("h1", "App"),
        h(
          Alert.Root,
          { intent: "error" },
          {
            default: () => [
              h(Alert.Title, null, () => "Heads up"),
              h(Alert.Description, null, () => "Check the form"),
              h(Alert.Close),
            ],
          },
        ),
        h(
          Banner.Root,
          { label: "Maintenance" },
          {
            default: () => [
              h(Banner.Title, null, () => "Tonight"),
              h(Banner.Close),
            ],
          },
        ),
        h(ToastRegion, { store: store as never }),
      ]),
  });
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
  await settle();
  assert.deepEqual(await blocking(), []);
});
