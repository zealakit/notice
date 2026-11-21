import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createToastStore, ToastRegion } from "../dist/index.js";
import { cleanup, mountAttached, settle, sleep } from "./support/mount.ts";

afterEach(cleanup);

async function setup(
  record: Record<string, unknown> = {},
  props: Record<string, unknown> = {},
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const wrapper = mountAttached(ToastRegion, { props: { store, ...props } });
  store.add({ id: "a", title: "A", ...record } as never);
  await settle();
  const el = wrapper.element as HTMLElement;
  return {
    store,
    wrapper,
    el,
    li: () => el.querySelector("li") as HTMLElement,
  };
}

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
  first.li().dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(first.store.get("a")?.dismissReason, "escape");
  cleanup();
  const locked = await setup({ dismissible: false });
  locked.li().dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(locked.store.get("a")?.state, "open");
});

test("hovering the region pauses the store and expands it", async () => {
  const { store, el } = await setup();
  el.dispatchEvent(new window.Event("pointerenter"));
  await settle();
  assert.equal(store.getSnapshot().paused, true);
  assert.equal(el.hasAttribute("data-expanded"), true);
  el.dispatchEvent(new window.Event("pointerleave"));
  assert.equal(store.getSnapshot().paused, false);
});

test("the hotkey focuses the list", async () => {
  const { el } = await setup();
  document.dispatchEvent(
    new window.KeyboardEvent("keydown", {
      code: "F8",
      key: "F8",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(document.activeElement, el.querySelector("ol"));
});

test("a toast is unmounted only after its exit finishes", async () => {
  let release!: () => void;
  const { store, li, el } = await setup();
  (li() as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((r) => (release = () => r(null))),
    },
  ];
  store.dismiss("a");
  await settle();
  await sleep(60);
  assert.equal(el.querySelectorAll("li").length, 1);
  assert.equal(li().getAttribute("data-state"), "closed");
  release();
  await sleep(30);
  await settle();
  assert.equal(el.querySelectorAll("li").length, 0);
});

test("toasts expire while the region is mounted", async () => {
  const store = createToastStore<never>({ duration: 60 });
  const wrapper = mountAttached(ToastRegion, { props: { store } });
  store.add({ title: "Bye" } as never);
  await settle();
  assert.equal(wrapper.element.querySelectorAll("li").length, 1);
  await sleep(250);
  await settle();
  assert.equal(wrapper.element.querySelectorAll("li").length, 0);
});

test("unmounting the region disconnects it: nothing is left to exit", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const wrapper = mountAttached(ToastRegion, { props: { store } });
  wrapper.unmount();
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id), undefined);
});
