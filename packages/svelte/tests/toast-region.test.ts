import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createToastStore, ToastRegion } from "../dist/index.js";
import RegionCustom from "./fixtures/region-custom.svelte";
import RegionStateful from "./fixtures/region-stateful.svelte";
import { cleanup, mountComponent, settle } from "./support/mount.ts";

afterEach(cleanup);

const store = () => createToastStore<never>({ duration: 60_000 });
const regionOf = (target: HTMLElement) =>
  target.firstElementChild as HTMLElement;

test("an empty region still renders its section and list", () => {
  const { target } = mountComponent(ToastRegion, {
    store: store(),
    label: "Alerts",
  });
  const section = regionOf(target);
  assert.equal(section.tagName, "SECTION");
  assert.equal(section.getAttribute("role"), "region");
  assert.equal(section.getAttribute("aria-label"), "Alerts (F8)");
  assert.equal(section.hasAttribute("data-empty"), true);
  assert.equal(section.firstElementChild?.tagName, "OL");
  assert.equal(
    section.querySelector("ol")?.hasAttribute("data-notice-list"),
    true,
  );
});

test("the default toast renders title, description, action and close", async () => {
  const s = store();
  const { target } = mountComponent(ToastRegion, { store: s });
  s.add({
    title: "Saved",
    description: "Live",
    action: { label: "Undo", altText: "Undo it" },
  } as never);
  await settle();
  const li = target.querySelector("li") as HTMLElement;
  assert.deepEqual(
    [...li.children].map((c) => c.getAttribute("data-notice-part")),
    ["title", "description", "action", "close"],
  );
  assert.equal(li.children[0]?.textContent, "Saved");
  assert.equal(li.children[2]?.textContent, "Undo");
  assert.equal(li.children[3]?.textContent, "×");
  assert.equal(li.getAttribute("aria-labelledby"), li.children[0]?.id);
});

test("a title-only, non-dismissible toast renders just the title", async () => {
  const s = store();
  const { target } = mountComponent(ToastRegion, { store: s });
  s.add({ title: "Hi", dismissible: false } as never);
  await settle();
  const li = target.querySelector("li") as HTMLElement;
  assert.deepEqual(
    [...li.children].map((c) => c.getAttribute("data-notice-part")),
    ["title"],
  );
});

test("the children snippet receives the record and index; items are keyed", async () => {
  const s = store();
  const { target } = mountComponent(RegionCustom, { store: s });
  s.add({ id: "a", title: "A" } as never);
  s.add({ id: "b", title: "B" } as never);
  await settle();
  const items = [...target.querySelectorAll("li")];
  assert.deepEqual(
    items.map((li) => li.textContent?.replace("×", "").trim()),
    ["A", "B"],
  );
  assert.deepEqual(
    items.map((li) => li.getAttribute("data-index-from-slot")),
    ["0", "1"],
  );
  s.add({ id: "c", title: "C" } as never);
  await settle();
  assert.equal(target.querySelector("li"), items[0]); // keyed: the first node survives
});

test("`as`, rest attributes and listProps", () => {
  const { target } = mountComponent(ToastRegion, {
    store: store(),
    as: "aside",
    class: "region",
    id: "r",
    listProps: { class: "list", "aria-label": "all" },
  });
  const el = regionOf(target);
  assert.equal(el.tagName, "ASIDE");
  assert.equal(el.className, "region");
  assert.equal(el.id, "r");
  assert.equal(el.querySelector("ol")?.className, "list");
  assert.equal(el.querySelector("ol")?.getAttribute("aria-label"), "all");
});

test("options update reactively without recreating the region", async () => {
  const { instance, target } = mountComponent(RegionStateful, {
    store: store(),
  });
  const section = regionOf(target);
  assert.equal(section.getAttribute("data-position"), "top-left");
  assert.equal(section.getAttribute("aria-label"), "Notifications (F8)");
  (instance as unknown as { setPosition(value: string): void }).setPosition(
    "top-center",
  );
  await settle();
  assert.equal(regionOf(target), section); // same element: not recreated
  assert.equal(section.getAttribute("data-position"), "top-center");
  (instance as unknown as { setHotkey(value: string[]): void }).setHotkey([
    "altKey",
    "KeyT",
  ]);
  await settle();
  assert.equal(section.getAttribute("aria-label"), "Notifications (Alt+T)");
});
