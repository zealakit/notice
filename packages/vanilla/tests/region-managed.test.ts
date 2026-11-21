import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createToastRegion, createToastStore } from "../dist/index.js";
import type { ToastRecord } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(resetDom);

const frame = () => new Promise((resolve) => setTimeout(resolve, 60));

function make(options: Record<string, unknown> = {}) {
  const store = createToastStore<string | Node>();
  const container = document.createElement("div");
  document.body.append(container);
  const region = createToastRegion({
    store: store as never,
    container,
    ...options,
  });
  const items = () => [...container.querySelectorAll("li")];
  return { store, container, region, items };
}

test("creates a region section and a list inside the container", () => {
  const { container, region } = make();
  const section = container.firstElementChild;
  assert.equal(section?.tagName, "SECTION");
  assert.equal(section?.getAttribute("role"), "region");
  assert.equal(section?.firstElementChild?.tagName, "OL");
  assert.equal(
    section?.firstElementChild?.hasAttribute("data-notice-list"),
    true,
  );
  region.destroy();
});

test("default markup: title only", () => {
  const { store, items, region } = make();
  store.add({ title: "Saved", dismissible: false });
  const [li] = items();
  assert.equal(li?.hasAttribute("data-notice-toast"), true);
  assert.deepEqual(
    [...(li?.children ?? [])].map((c) => c.tagName),
    ["DIV"],
  );
  assert.equal(li?.children[0]?.textContent, "Saved");
  assert.equal(li?.children[0]?.getAttribute("data-notice-part"), "title");
  assert.equal(li?.getAttribute("aria-labelledby"), li?.children[0]?.id);
  region.destroy();
});

test("default markup: title, description, action and close", () => {
  const { store, items, region } = make();
  store.add({
    title: "T",
    description: "D",
    action: { label: "Undo", altText: "Undo it" },
  });
  const [li] = items();
  assert.deepEqual(
    [...(li?.children ?? [])].map((c) => c.getAttribute("data-notice-part")),
    ["title", "description", "action", "close"],
  );
  const [, , action, close] = [...(li?.children ?? [])];
  assert.equal(action?.tagName, "BUTTON");
  assert.equal(action?.textContent, "Undo");
  assert.equal(action?.getAttribute("type"), "button");
  assert.equal(close?.textContent, "×");
  assert.equal(close?.getAttribute("aria-label"), "Close notification");
  region.destroy();
});

test("a Node is used as content, and cloned when it already has a parent", () => {
  const { store, items, region } = make();
  const loose = document.createElement("strong");
  loose.textContent = "bold";
  const attached = document.createElement("em");
  attached.textContent = "em";
  document.body.append(attached);
  store.add({ title: loose, description: attached });
  const [li] = items();
  assert.equal(li?.children[0]?.firstChild, loose);
  assert.notEqual(li?.children[1]?.firstChild, attached);
  assert.equal(li?.children[1]?.textContent, "em");
  assert.equal(attached.parentNode, document.body);
  region.destroy();
});

test("keyed order follows the snapshot, and the DOM node is kept across updates of other fields", () => {
  const { store, items, region } = make();
  store.add({ id: "a", title: "A" });
  store.add({ id: "b", title: "B" });
  store.add({ id: "c", title: "C" });
  const [a] = items();
  assert.deepEqual(
    items().map((li) => li.textContent?.slice(0, 1)),
    ["A", "B", "C"],
  );
  store.update("a", { duration: 9000 });
  assert.equal(items()[0], a);
  region.destroy();
});

test("a content change re-renders the toast in place", () => {
  const { store, items, region } = make();
  store.add({ id: "a", title: "A" });
  store.add({ id: "b", title: "B" });
  const before = items()[0];
  store.update("a", { title: "A2" });
  assert.notEqual(items()[0], before);
  assert.equal(items()[0]?.children[0]?.textContent, "A2");
  assert.equal(items().length, 2);
  region.destroy();
});

test("custom render and update", () => {
  const updated: string[] = [];
  const { store, items, region } = make({
    render(
      toast: ToastRecord<string>,
      parts: { root(e: HTMLElement): void; title(e: HTMLElement): void },
    ) {
      const li = document.createElement("li");
      li.className = "mine";
      const strong = document.createElement("strong");
      strong.textContent = String(toast.title);
      li.append(strong);
      parts.root(li);
      parts.title(strong);
      return li;
    },
    update(toast: ToastRecord<string>, element: HTMLElement) {
      updated.push(String(toast.title));
      const strong = element.querySelector("strong");
      if (strong) {
        strong.textContent = String(toast.title);
      }
    },
  });
  store.add({ id: "a", title: "One" });
  const li = items()[0];
  assert.equal(li?.className, "mine");
  assert.equal(
    li?.querySelector("strong")?.getAttribute("data-notice-part"),
    "title",
  );
  store.update("a", { title: "Two" });
  assert.equal(items()[0], li);
  assert.equal(li?.querySelector("strong")?.textContent, "Two");
  assert.ok(updated.includes("Two"));
  region.destroy();
});

test("a render that never calls parts.root still gets the root props", () => {
  const { store, items, region } = make({
    render: () => document.createElement("li"),
  });
  store.add({ id: "a" });
  assert.equal(items()[0]?.id, "notice-toast-a");
  region.destroy();
});

test("the element is removed only after Core finished the exit", async () => {
  let release!: () => void;
  const { store, items, region } = make({
    render(_toast: unknown, parts: { root(e: HTMLElement): void }) {
      const li = document.createElement("li");
      (li as unknown as { getAnimations: unknown }).getAnimations = () => [
        {
          effect: { getComputedTiming: () => ({ endTime: 100 }) },
          finished: new Promise((resolve) => (release = () => resolve(null))),
        },
      ];
      parts.root(li);
      return li;
    },
  });
  store.add({ id: "a", title: "A" });
  store.dismiss("a");
  await frame();
  assert.equal(items().length, 1);
  assert.equal(items()[0]?.getAttribute("data-state"), "closed");
  release();
  await frame();
  assert.equal(items().length, 0);
  region.destroy();
});

test("a closing toast keeps its element (no re-render) so exit transitions work", async () => {
  let release!: () => void;
  const { store, items, region } = make({
    render(_t: unknown, parts: { root(e: HTMLElement): void }) {
      const li = document.createElement("li");
      (li as unknown as { getAnimations: unknown }).getAnimations = () => [
        {
          effect: { getComputedTiming: () => ({ endTime: 100 }) },
          finished: new Promise((r) => (release = () => r(null))),
        },
      ];
      parts.root(li);
      return li;
    },
  });
  store.add({ id: "a" });
  const li = items()[0];
  store.dismiss("a");
  assert.equal(items()[0], li);
  await frame(); // the exit queries the element's animations after one frame
  assert.equal(items()[0], li);
  release();
  await frame();
  region.destroy();
});
