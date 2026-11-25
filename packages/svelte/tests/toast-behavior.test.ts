import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createToastStore, ToastRegion } from "../dist/index.js";
import { cleanup, mountComponent, settle, sleep } from "./support/mount.ts";

afterEach(cleanup);

async function setup(
  record: Record<string, unknown> = {},
  props: Record<string, unknown> = {},
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const { target } = mountComponent(ToastRegion, { store, ...props });
  store.add({ id: "a", title: "A", ...record } as never);
  await settle();
  const el = target.firstElementChild as HTMLElement;
  return { store, target, el, li: () => el.querySelector("li") as HTMLElement };
}

const key = (target: EventTarget, init: KeyboardEventInit) =>
  target.dispatchEvent(
    new window.KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );

test("Close dismisses with reason close", async () => {
  const { store, el } = await setup();
  (el.querySelector("[data-notice-part=close]") as HTMLElement).click();
  assert.equal(store.get("a")?.dismissReason, "close");
});

test("Action runs the record's onClick, then dismisses with reason action", async () => {
  const clicked: string[] = [];
  const { store, el } = await setup({
    action: {
      label: "Undo",
      altText: "Undo",
      onClick: (_e: Event, t: { id: string }) => clicked.push(t.id),
    },
  });
  (el.querySelector("[data-notice-part=action]") as HTMLElement).click();
  assert.deepEqual(clicked, ["a"]);
  assert.equal(store.get("a")?.dismissReason, "action");
});

test("an Action that prevents default keeps the toast open", async () => {
  const { store, el } = await setup({
    action: {
      label: "Keep",
      altText: "Keep",
      onClick: (e: Event) => e.preventDefault(),
    },
  });
  (el.querySelector("[data-notice-part=action]") as HTMLElement).click();
  assert.equal(store.get("a")?.state, "open");
});

test("Escape inside a toast dismisses with reason escape; non-dismissible ignores it", async () => {
  const first = await setup();
  key(first.li(), { key: "Escape" });
  assert.equal(first.store.get("a")?.dismissReason, "escape");
  cleanup();
  const locked = await setup({ dismissible: false });
  key(locked.li(), { key: "Escape" });
  assert.equal(locked.store.get("a")?.state, "open");
});

test("hovering the region pauses the store and expands it", async () => {
  const { store, el } = await setup();
  el.dispatchEvent(new window.Event("pointerenter"));
  await settle();
  assert.equal(store.getSnapshot().paused, true);
  assert.equal(el.hasAttribute("data-expanded"), true);
  el.dispatchEvent(new window.Event("pointerleave"));
  await settle();
  assert.equal(store.getSnapshot().paused, false);
});

test("the hotkey focuses the list", async () => {
  const { el } = await setup();
  key(document, { code: "F8", key: "F8" });
  assert.equal(document.activeElement, el.querySelector("ol"));
});

test("a toast is removed only after its exit finishes", async () => {
  let release!: () => void;
  let exitWaitStarted!: () => void;
  // The product waits one frame before it starts the exit wait (so the closed
  // state is in the DOM first). Waiting for that start is deterministic; a fixed
  // sleep was a race with that frame under a loaded test run.
  const started = new Promise<void>((resolve) => {
    exitWaitStarted = resolve;
  });
  const { store, li, el } = await setup();
  (li() as unknown as { getAnimations: unknown }).getAnimations = () => {
    exitWaitStarted();
    return [
      {
        effect: { getComputedTiming: () => ({ endTime: 100 }) },
        finished: new Promise((r) => (release = () => r(null))),
      },
    ];
  };
  store.dismiss("a");
  await settle();
  await started;
  await settle();
  assert.equal(el.querySelectorAll("li").length, 1);
  assert.equal(li().getAttribute("data-state"), "closed");
  // The removal is the product's promise chain plus one Svelte render; wait for
  // the DOM event instead of guessing a duration (a timeout only stops a hang,
  // the assertion below still has to pass).
  const removed = new Promise<void>((resolve) => {
    const observer = new MutationObserver(() => {
      if (el.querySelectorAll("li").length === 0) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(el, { childList: true, subtree: true });
  });
  release();
  await Promise.race([removed, sleep(2000)]);
  assert.equal(el.querySelectorAll("li").length, 0);
});

test("toasts expire while the region is mounted", async () => {
  const store = createToastStore<never>({ duration: 60 });
  const { target } = mountComponent(ToastRegion, { store });
  store.add({ title: "Bye" } as never);
  await settle();
  assert.equal(target.querySelectorAll("li").length, 1);
  await sleep(250);
  await settle();
  assert.equal(target.querySelectorAll("li").length, 0);
});

test("unmounting the region disconnects it: nothing is left to exit", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  mountComponent(ToastRegion, { store });
  cleanup();
  await settle();
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id), undefined);
});
