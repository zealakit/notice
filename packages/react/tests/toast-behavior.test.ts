import assert from "node:assert/strict";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { createToastStore, ToastRegion } from "../dist/index.js";

afterEach(cleanup);

const sleep = (ms: number) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

function setup(
  record: Record<string, unknown> = {},
  props: Record<string, unknown> = {},
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const view = render(h(ToastRegion, { store, ...props } as never));
  act(() => void store.add({ id: "a", title: "A", ...record } as never));
  const li = () => view.container.querySelector("li") as HTMLElement;
  return { store, li, ...view };
}

test("Close dismisses with reason close", () => {
  const { store, container } = setup();
  fireEvent.click(
    container.querySelector("[data-notice-part=close]") as HTMLElement,
  );
  assert.equal(store.get("a")?.dismissReason, "close");
});

test("Action runs the record's onClick, then dismisses with reason action", () => {
  const clicked: string[] = [];
  const { store, container } = setup({
    action: {
      label: "Undo",
      altText: "Undo",
      onClick: (_e: Event, t: { id: string }) => clicked.push(t.id),
    },
  });
  fireEvent.click(
    container.querySelector("[data-notice-part=action]") as HTMLElement,
  );
  assert.deepEqual(clicked, ["a"]);
  assert.equal(store.get("a")?.dismissReason, "action");
});

test("an Action that prevents default keeps the toast open", () => {
  const { store, container } = setup({
    action: {
      label: "Keep",
      altText: "Keep",
      onClick: (e: Event) => e.preventDefault(),
    },
  });
  fireEvent.click(
    container.querySelector("[data-notice-part=action]") as HTMLElement,
  );
  assert.equal(store.get("a")?.state, "open");
});

test("Escape inside a toast dismisses with reason escape; non-dismissible ignores it", () => {
  const first = setup();
  fireEvent.keyDown(first.li(), { key: "Escape" });
  assert.equal(first.store.get("a")?.dismissReason, "escape");
  cleanup();
  const locked = setup({ dismissible: false });
  fireEvent.keyDown(locked.li(), { key: "Escape" });
  assert.equal(locked.store.get("a")?.state, "open");
});

test("hovering the region pauses the store and expands it", () => {
  const { store, container } = setup();
  const section = container.querySelector("section") as HTMLElement;
  fireEvent.pointerEnter(section);
  assert.equal(store.getSnapshot().paused, true);
  assert.equal(section.hasAttribute("data-expanded"), true);
  fireEvent.pointerLeave(section);
  assert.equal(store.getSnapshot().paused, false);
});

test("the hotkey focuses the list", () => {
  const { container } = setup();
  fireEvent.keyDown(document.body, { key: "F8", code: "F8" });
  assert.equal(document.activeElement, container.querySelector("ol"));
});

test("a toast is unmounted only after its exit finishes", async () => {
  let release!: () => void;
  const { store, li, container } = setup();
  (li() as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((r) => (release = () => r(null))),
    },
  ];
  act(() => store.dismiss("a"));
  await sleep(60);
  assert.equal(container.querySelectorAll("li").length, 1);
  assert.equal(li().getAttribute("data-state"), "closed");
  release();
  await sleep(30);
  assert.equal(container.querySelectorAll("li").length, 0);
});

test("unmounting the region disconnects it: nothing is left to exit", () => {
  const { store, unmount } = setup();
  unmount();
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id), undefined);
});
