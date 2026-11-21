import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { createToastStore, ToastRegion } from "../dist/index.js";

afterEach(cleanup);

function setup(props: Record<string, unknown> = {}) {
  const store = createToastStore<never>({ duration: 60_000 });
  const view = render(h(ToastRegion, { store, ...props } as never));
  return { store, ...view };
}

test("an empty region still renders its section and list", () => {
  const { container } = setup({ label: "Alerts" });
  const section = container.querySelector("section");
  assert.equal(section?.getAttribute("role"), "region");
  assert.equal(section?.getAttribute("aria-label"), "Alerts (F8)");
  assert.equal(section?.hasAttribute("data-empty"), true);
  assert.equal(section?.firstElementChild?.tagName, "OL");
  assert.equal(
    section?.querySelector("ol")?.hasAttribute("data-notice-list"),
    true,
  );
});

test("the default renderer: title, description, action and close", () => {
  const { store, container } = setup();
  act(
    () =>
      void store.add({
        title: "Saved",
        description: "Live",
        action: { label: "Undo", altText: "Undo it" },
      } as never),
  );
  const li = container.querySelector("li") as HTMLElement;
  assert.equal(li.hasAttribute("data-notice-toast"), true);
  assert.deepEqual(
    [...li.children].map((c) => c.getAttribute("data-notice-part")),
    ["title", "description", "action", "close"],
  );
  assert.equal(li.children[0]?.textContent, "Saved");
  assert.equal(li.children[2]?.textContent, "Undo");
  assert.equal(li.children[3]?.textContent, "×");
  assert.equal(li.getAttribute("aria-labelledby"), li.children[0]?.id);
  assert.equal(li.getAttribute("aria-describedby"), li.children[1]?.id);
});

test("a title-only, non-dismissible toast renders just the title", () => {
  const { store, container } = setup();
  act(() => void store.add({ title: "Hi", dismissible: false } as never));
  const li = container.querySelector("li") as HTMLElement;
  assert.deepEqual(
    [...li.children].map((c) => c.getAttribute("data-notice-part")),
    ["title"],
  );
});

test("the render function gets the record and index; the region keys the items", () => {
  const seen: [string, number][] = [];
  const { store, container } = setup({
    children: (toast: { id: string; title: string }, index: number) => {
      seen.push([toast.id, index]);
      return h("li", { "data-mine": toast.title }, toast.title);
    },
  });
  act(() => {
    store.add({ id: "a", title: "A" } as never);
    store.add({ id: "b", title: "B" } as never);
  });
  assert.deepEqual(
    [...container.querySelectorAll("li")].map((li) =>
      li.getAttribute("data-mine"),
    ),
    ["A", "B"],
  );
  assert.ok(seen.some(([id, i]) => id === "b" && i === 1));
});

test("listProps reach the <ol> and consumer props reach the <section>", () => {
  const { container } = setup({
    listProps: { className: "list", "aria-label": "all" },
    className: "region",
    id: "r",
  });
  assert.equal(container.querySelector("ol")?.className, "list");
  assert.equal(
    container.querySelector("ol")?.getAttribute("aria-label"),
    "all",
  );
  assert.equal(container.querySelector("section")?.className, "region");
  assert.equal(container.querySelector("section")?.id, "r");
});

test("options flow to Core and update without recreating the region", () => {
  const store = createToastStore<never>();
  const view = render(h(ToastRegion, { store, position: "top-left" } as never));
  assert.equal(
    view.container.querySelector("section")?.getAttribute("data-position"),
    "top-left",
  );
  view.rerender(
    h(ToastRegion, {
      store,
      position: "top-center",
      hotkey: ["altKey", "KeyT"],
    } as never),
  );
  const section = view.container.querySelector("section");
  assert.equal(section?.getAttribute("data-position"), "top-center");
  assert.equal(section?.getAttribute("aria-label"), "Notifications (Alt+T)");
});

test("inline array and object options do not cause an update loop", () => {
  const store = createToastStore<never>();
  let renders = 0;
  const Probe = () => {
    renders += 1;
    return h(ToastRegion, {
      store,
      hotkey: ["F8"],
      animation: { duration: 100 },
    } as never);
  };
  const view = render(h(Probe));
  view.rerender(h(Probe));
  assert.ok(renders < 6, `rendered ${renders} times`);
});

test("the ref reaches the section", () => {
  const ref = { current: null as HTMLElement | null };
  const store = createToastStore<never>();
  const { container } = render(h(ToastRegion, { store, ref } as never));
  assert.equal(ref.current, container.querySelector("section"));
});
