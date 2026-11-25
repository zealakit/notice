import assert from "node:assert/strict";
import { cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h, useEffect } from "react";
import { createDialog } from "@zealakit/overlay-vanilla";
import { createToastStore, ToastRegion } from "../dist/index.js";

/**
 * Plan 05-2 Step 4 in React — the component-level mirror of
 * `packages/vanilla/tests/modal-interplay.test.ts` (X21, X22).
 *
 * The modal is the **overlay pilot**: it is opened through
 * `@zealakit/overlay-vanilla`'s `createDialog` inside an effect rather than through
 * `@zealakit/overlay-react`, because this workspace loads two React copies (notice
 * and overlay each own one through their `link:` dev dependencies), and a second
 * React instance cannot share hooks with the first. The Dialog under test is the
 * same overlay implementation and the same release candidate; only the mount path
 * differs. Notice's React adapter, its region and its rendering are what this file
 * asserts on.
 */

afterEach(cleanup);

/** Mounts an overlay Dialog (imperatively) plus notice's React region. */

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

function OverlayModal({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.textContent = "Open";
    const content = document.createElement("div");
    content.innerHTML = "<p>Modal body</p>";
    document.body.append(trigger, content);
    const dialog = createDialog({ trigger, content });
    dialog.open();
    return () => {
      dialog.destroy();
      trigger.remove();
      content.remove();
    };
  }, []);
  return children;
}

test("[X21] React: a toast raised during an overlay Dialog is announced", async () => {
  const store = createToastStore<never>({ duration: 1000 });
  const { container } = render(
    h(OverlayModal, null, h(ToastRegion, { store } as never)),
  );

  const section = container.querySelector("section");
  assert.ok(section !== null, "the toast region rendered");
  assert.ok(
    section.closest("[inert]") !== null,
    "overlay's modal inerts the region, it being part of the page",
  );

  store.add({ title: "Saved", intent: "success" } as never);
  // Notice merges bursts for 100 ms before handing the text to the engine, and
  // the engine creates its live region on the first announcement, so poll.
  const live = await waitFor(() => {
    const region = document.querySelector('[data-zealakit-announcer="polite"]');
    return region !== null && /Saved/.test(region.textContent ?? "")
      ? region
      : null;
  }, 2000);
  assert.ok(live !== null, "the engine's polite region exists");
  assert.ok(
    live.closest("[inert]") === null,
    "the live region stays outside the inert subtree",
  );
  assert.match(
    live.textContent ?? "",
    /Saved/,
    "the toast text reached the live region",
  );
});

test("[X22] React: the toast region is unreachable during the Dialog, then F8 works", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const { container } = render(
    h(OverlayModal, null, h(ToastRegion, { store } as never)),
  );
  const section = container.querySelector("section");
  const list = container.querySelector("ol");
  assert.ok(section !== null && list !== null);

  store.add({ title: "Draft saved", intent: "info" } as never);
  assert.ok(
    section.closest("[inert]") !== null,
    "inert while the Dialog is open",
  );

  document.body.dispatchEvent(
    Object.assign(new Event("keydown", { bubbles: true }), {
      key: "F8",
      code: "F8",
    }),
  );
  assert.ok(document.activeElement !== list, "F8 cannot enter an inert region");
});

test("[X22] React: F8 reaches the toasts once the Dialog unmounts", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const view = render(h(ToastRegion, { store } as never));
  store.add({ title: "Draft saved", intent: "info" } as never);

  // Unmounting the modal releases its layer, so the page is no longer inert.
  view.unmount();
  render(h(ToastRegion, { store } as never));

  const list = document.querySelector("ol");
  assert.ok(list !== null);
  assert.ok(
    document.querySelector("section")?.closest("[inert]") === null,
    "nothing is inert after the Dialog unmounts",
  );
  document.body.dispatchEvent(
    Object.assign(new Event("keydown", { bubbles: true }), {
      key: "F8",
      code: "F8",
    }),
  );
  assert.ok(document.activeElement === list, "F8 focuses the toast list again");
});
