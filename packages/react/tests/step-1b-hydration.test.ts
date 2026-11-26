import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act } from "@testing-library/react";
import { Alert, Banner, createToastStore, ToastRegion } from "../dist/index.js";

/**
 * `[NQ11]` React hydration: server render, hydrate, zero warnings, identical
 * ids and ARIA. The SSR-import half lives in `tests/step-1b/hydration.test.ts`.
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

/** Every id and aria-* attribute in the container, keyed by tag + position. */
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

test("[NQ11] React: the toast region hydrates with zero warnings and identical ARIA", async () => {
  const store = createToastStore<never>({ duration: 1000 });
  const tree = h(ToastRegion, { store, label: "Notifications" } as never);

  const html = renderToString(tree);
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const before = surface(container);

  const warnings = collectWarnings();
  try {
    await act(async () => {
      hydrateRoot(container, tree);
    });
  } finally {
    warnings.restore();
  }

  const hydrationWarnings = warnings.messages.filter((message) =>
    /hydrat|did not match|server/i.test(message),
  );
  assert.deepEqual(hydrationWarnings, [], "no hydration warnings");
  assert.equal(surface(container), before, "ids and aria-* survive hydration");
  assert.ok(before.includes("aria-label=Notifications (F8)"));
  container.remove();
});

/** Every element with all of its attributes, and the text: the whole visible markup. */
function snapshot(root: ParentNode & Node): string {
  const elements = [...root.querySelectorAll("*")].map((element) => {
    const attrs = [...element.attributes]
      .map((attribute) => `${attribute.name}=${attribute.value}`)
      .sort();
    return `${element.tagName}:${attrs.join(",")}`;
  });
  return `${elements.join("|")}#${root.textContent?.replace(/\s+/g, "")}`;
}

/**
 * Q3 (accepted): the Alert root gains exactly `aria-labelledby` and
 * `aria-describedby` after mount. Take them off again and nothing else may differ.
 */
function assertOnlyAssociationsAdded(
  container: ParentNode & Node,
  server: string,
): void {
  const alert = container.querySelector("[data-notice-alert]");
  assert.ok(alert, "the Alert root is there");
  for (const [attribute, part] of [
    ["aria-labelledby", "title"],
    ["aria-describedby", "description"],
  ] as const) {
    const target = container.querySelector(
      `[data-notice-alert] [data-notice-part="${part}"]`,
    );
    assert.ok(target?.id, `the ${part} has an id`);
    assert.equal(
      alert.getAttribute(attribute),
      target.id,
      `${attribute} is added after mount`,
    );
    alert.removeAttribute(attribute);
  }
  // Q14 (accepted): `data-dismissible` appears after mount, when the Close part registers.
  assert.equal(
    alert.getAttribute("data-dismissible"),
    "",
    "data-dismissible is added after mount",
  );
  alert.removeAttribute("data-dismissible");
  assert.equal(snapshot(container), server, "nothing else changed after mount");
}

test("[NQ11] React: an Alert gains only its associations and data-dismissible after mount, with no hydration warning", async () => {
  const tree = h(
    Alert.Root,
    { intent: "error" },
    h(Alert.Title, null, "Heads up"),
    h(Alert.Description, null, "Details"),
    h(Alert.Close, null, "×"),
  );

  const html = renderToString(tree);
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const before = snapshot(container);
  const rootBefore = container.firstElementChild;
  assert.equal(
    rootBefore?.getAttribute("aria-labelledby"),
    null,
    "server root has no association",
  );

  const warnings = collectWarnings();
  try {
    await act(async () => {
      hydrateRoot(container, tree);
    });
  } finally {
    warnings.restore();
  }

  const hydrationWarnings = warnings.messages.filter((message) =>
    /hydrat|did not match|server/i.test(message),
  );
  assert.deepEqual(hydrationWarnings, [], "no hydration warnings");
  assertOnlyAssociationsAdded(container, before);
  container.remove();
});

test("[NQ11] React: a Banner swaps its aria-label for its title after mount, and nothing else", async () => {
  const tree = h(
    Banner.Root,
    { label: "Sale" } as never,
    h(Banner.Title, null, "Big sale"),
  );
  const container = document.createElement("div");
  container.innerHTML = renderToString(tree);
  document.body.append(container);
  const before = snapshot(container);

  const warnings = collectWarnings();
  try {
    await act(async () => {
      hydrateRoot(container, tree);
    });
  } finally {
    warnings.restore();
  }
  assert.deepEqual(
    warnings.messages.filter((message) =>
      /hydrat|did not match|server/i.test(message),
    ),
    [],
    "no hydration warnings",
  );

  const banner = container.querySelector("[data-notice-banner]");
  const title = banner?.querySelector('[data-notice-part="title"]');
  assert.ok(banner && title?.id, "the Banner and its title are there");
  // Q14 (accepted): the server names the Banner with `aria-label`; after mount its title does.
  assert.equal(banner.getAttribute("aria-labelledby"), title.id);
  assert.equal(banner.getAttribute("aria-label"), null);
  banner.removeAttribute("aria-labelledby");
  banner.setAttribute("aria-label", "Sale");
  assert.equal(snapshot(container), before, "nothing else changed after mount");
  container.remove();
});
