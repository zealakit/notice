import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { h } from "vue";
import { createToastStore, Toast, ToastRegion } from "../dist/index.js";
import { cleanup, mountAttached, settle } from "./support/mount.ts";

afterEach(cleanup);

const store = () => createToastStore<never>({ duration: 60_000 });

test("an empty region still renders its section and list", () => {
  const wrapper = mountAttached(ToastRegion, {
    props: { store: store(), label: "Alerts" },
  });
  const section = wrapper.element as HTMLElement;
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
  const wrapper = mountAttached(ToastRegion, { props: { store: s } });
  s.add({
    title: "Saved",
    description: "Live",
    action: { label: "Undo", altText: "Undo it" },
  } as never);
  await settle();
  const li = wrapper.element.querySelector("li") as HTMLElement;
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
  const wrapper = mountAttached(ToastRegion, { props: { store: s } });
  s.add({ title: "Hi", dismissible: false } as never);
  await settle();
  const li = wrapper.element.querySelector("li") as HTMLElement;
  assert.deepEqual(
    [...li.children].map((c) => c.getAttribute("data-notice-part")),
    ["title"],
  );
});

test("the scoped slot gets { toast, index } and the region keys the items", async () => {
  const s = store();
  const seen: [string, number][] = [];
  const wrapper = mountAttached(ToastRegion, {
    props: { store: s },
    slots: {
      default: ({
        toast,
        index,
      }: {
        toast: { id: string; title: string };
        index: number;
      }) => {
        seen.push([toast.id, index]);
        return h(Toast.Root, { toast: toast as never }, () => h(Toast.Title));
      },
    },
  });
  s.add({ id: "a", title: "A" } as never);
  s.add({ id: "b", title: "B" } as never);
  await settle();
  assert.deepEqual(
    [...wrapper.element.querySelectorAll("li")].map((li) => li.textContent),
    ["A", "B"],
  );
  assert.ok(seen.some(([id, i]) => id === "b" && i === 1));
  // Items keep their DOM nodes when another toast is added (keyed).
  const first = wrapper.element.querySelector("li");
  s.add({ id: "c", title: "C" } as never);
  await settle();
  assert.equal(wrapper.element.querySelector("li"), first);
});

test("`as`, fallthrough attrs and listAttrs", () => {
  const wrapper = mountAttached(ToastRegion, {
    props: {
      store: store(),
      as: "aside",
      listAttrs: { class: "list", "aria-label": "all" },
    },
    attrs: { class: "region", id: "r" },
  });
  const el = wrapper.element as HTMLElement;
  assert.equal(el.tagName, "ASIDE");
  assert.equal(el.className, "region");
  assert.equal(el.id, "r");
  assert.equal(el.querySelector("ol")?.className, "list");
  assert.equal(el.querySelector("ol")?.getAttribute("aria-label"), "all");
});

test("options update without recreating the region", async () => {
  const wrapper = mountAttached(ToastRegion, {
    props: { store: store(), position: "top-left" },
  });
  assert.equal(wrapper.element.getAttribute("data-position"), "top-left");
  await wrapper.setProps({
    position: "top-center",
    hotkey: ["altKey", "KeyT"],
  });
  await settle();
  assert.equal(wrapper.element.getAttribute("data-position"), "top-center");
  assert.equal(
    wrapper.element.getAttribute("aria-label"),
    "Notifications (Alt+T)",
  );
});
