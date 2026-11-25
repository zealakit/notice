import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createDialog } from "@zealakit/overlay-vanilla";
import { createToastRegion, createToastStore } from "../dist/index.js";
import { dispatchKey, resetDom } from "./support/dom.ts";

/**
 * Plan 05-2 Step 4 — toasts and an overlay modal dialog (X21, X22).
 *
 * The "other package with a modal" is the **overlay pilot**
 * (`link:../../../overlay/packages/vanilla`), the release candidate from G-OV,
 * so this proves the interaction against the real modal implementation rather
 * than a fake.
 */

const controllers: { destroy: () => void }[] = [];

afterEach(() => {
  // The hotkey listener is shared per document, so a leftover region would keep
  // handling F8 for the next test (first handler wins).
  for (const controller of controllers.splice(0)) {
    controller.destroy();
  }
  resetDom();
});

/** Poll until `read()` returns something truthy, or the deadline passes. */
async function waitFor<T>(
  read: () => T | null,
  timeoutMs: number,
): Promise<T | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = read();
    if (value !== null) {
      return value;
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return null;
}

function makeRegion(options: Record<string, unknown> = {}) {
  const store = createToastStore<string>({ duration: 1000 });
  const container = document.createElement("div");
  document.body.append(container);
  const region = createToastRegion({
    store: store as never,
    container,
    ...options,
  });
  controllers.push(region);
  const section = container.querySelector("section") as HTMLElement;
  const list = container.querySelector("ol") as HTMLElement;
  return { store, region, section, list, container };
}

function openDialog(): {
  close: () => void;
  content: HTMLElement;
  trigger: HTMLElement;
} {
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.textContent = "Open dialog";
  const content = document.createElement("div");
  content.textContent = "Modal body";
  document.body.append(trigger, content);
  const dialog = createDialog({ trigger, content });
  dialog.open();
  return { close: () => dialog.destroy(), content, trigger };
}

test("[X21] a toast raised during an overlay modal is still announced", async () => {
  const { store, section } = makeRegion();
  const dialog = openDialog();
  try {
    // The dialog inerts its body-level siblings, so the toast region is inert.
    assert.ok(
      section.closest("[inert]") !== null,
      "the toast region is inert during the modal",
    );

    store.add({ title: "Saved", intent: "success" });
    // Notice merges bursts for 100 ms before handing the text to the engine, and
    // the engine creates its live region on the first announcement, so poll.
    // overlay's modal background deliberately skips `aria-live` elements, so the
    // region stays outside the inert subtree and is read (X21).
    const live = await waitFor(() => {
      const region = document.querySelector(
        '[data-zealakit-announcer="polite"]',
      );
      return region !== null && /Saved/.test(region.textContent ?? "")
        ? region
        : null;
    }, 2000);
    assert.ok(live !== null, "the engine's polite region exists");
    assert.ok(
      live.closest("[inert]") === null,
      "the live region is not inert during the modal",
    );
    assert.match(
      live.textContent ?? "",
      /Saved/,
      "the toast text reached the live region",
    );
  } finally {
    dialog.close();
  }
});

test("[X22] the toast region cannot be reached while the modal is open, then works again", () => {
  const { store, section, list } = makeRegion();
  store.add({ title: "Draft saved", intent: "info" });
  const dialog = openDialog();
  try {
    assert.ok(section.closest("[inert]") !== null, "inert during the modal");

    // F8 still runs (notice's jump key is not gated by inert), but focus cannot
    // land inside an inert subtree, so the list never becomes the active element.
    dispatchKey(document.body, { key: "F8", code: "F8" });
    assert.ok(
      document.activeElement !== list,
      "focus cannot enter an inert region (E17)",
    );

    // Programmatic focus is blocked as well, inside an inert subtree.
    list.focus();
    assert.ok(
      document.activeElement !== list,
      "focus() is refused inside an inert subtree",
    );
  } finally {
    dialog.close();
  }

  // After the modal closes the region works exactly as before.
  dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.ok(
    document.activeElement === list,
    "F8 reaches the toasts after the modal closes",
  );
});
