import assert from "node:assert/strict";
import { test } from "node:test";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { Alert, createToastStore, ToastRegion } from "../dist/index.js";

/**
 * `[NQ11]` Vue hydration: server render, hydrate, zero warnings, identical ids
 * and ARIA.
 */

function collectWarnings() {
  const messages: string[] = [];
  const originalError = console.error;
  const originalWarn = console.warn;
  console.error = (...args: unknown[]) => messages.push(String(args[0]));
  console.warn = (...args: unknown[]) => messages.push(String(args[0]));
  return {
    messages,
    restore() {
      console.error = originalError;
      console.warn = originalWarn;
    },
  };
}

function surface(root: ParentNode): string {
  return [...root.querySelectorAll("*")]
    .map((element, index) => {
      const attrs = [...element.attributes]
        .filter(
          (attribute) =>
            attribute.name === "id" || attribute.name.startsWith("aria-"),
        )
        .map((attribute) => `${attribute.name}=${attribute.value}`)
        .sort()
        .join(",");
      return `${index}:${element.tagName}:${attrs}`;
    })
    .join("|");
}

test("[NQ11] Vue: the toast region hydrates with zero warnings and identical ARIA", async () => {
  const store = createToastStore<never>({ duration: 1000 });
  const make = () =>
    createSSRApp({
      render: () => h(ToastRegion as never, { store, label: "Notifications" }),
    });

  const html = await renderToString(make());
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const before = surface(container);

  const warnings = collectWarnings();
  try {
    make().mount(container);
    await nextTick();
  } finally {
    warnings.restore();
  }

  const hydrationWarnings = warnings.messages.filter((message) =>
    /hydrat|mismatch/i.test(message),
  );
  assert.deepEqual(hydrationWarnings, [], "no hydration warnings");
  assert.equal(surface(container), before, "ids and aria-* survive hydration");
  container.remove();
});

test("[NQ11] Vue: an Alert records the aria-labelledby added after mount, with no hydration warning", async () => {
  const make = () =>
    createSSRApp({
      render: () =>
        h(Alert.Root, { intent: "error" }, () => [
          h(Alert.Title, null, () => "Heads up"),
        ]),
    });

  const html = await renderToString(make());
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const before = container.innerHTML;
  const rootBefore = container.firstElementChild;
  assert.equal(
    rootBefore?.getAttribute("aria-labelledby"),
    null,
    "server root has no association",
  );

  const warnings = collectWarnings();
  try {
    make().mount(container);
    await nextTick();
  } finally {
    warnings.restore();
  }

  const hydrationWarnings = warnings.messages.filter((message) =>
    /hydrat|mismatch/i.test(message),
  );
  assert.deepEqual(hydrationWarnings, [], "no hydration warnings");
  const rootAfter = container.firstElementChild;
  const title = container.querySelector('[id$="-title"]');
  assert.ok(title?.id, "the title has its id");
  assert.equal(
    rootAfter?.getAttribute("aria-labelledby"),
    title.id,
    "the association is added after mount (Q3 accepted)",
  );
  assert.notEqual(
    container.innerHTML,
    before,
    "markup after mount is recorded as different",
  );
  container.remove();
});
