import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { h } from "vue";
import {
  createToastStore,
  Toast,
  ToastRegion,
  ToastRoot,
} from "../dist/index.js";
import { cleanup, mountAttached, settle } from "./support/mount.ts";

afterEach(cleanup);

async function custom(
  render: (toast: never) => unknown,
  record: Record<string, unknown> = { title: "T" },
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const wrapper = mountAttached(ToastRegion, {
    props: { store },
    slots: { default: ({ toast }: { toast: never }) => render(toast) },
  });
  store.add({ id: "a", ...record } as never);
  await settle();
  return { store, wrapper, el: wrapper.element as HTMLElement };
}
const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-notice-part=${name}]`) as HTMLElement;

test("every part carries its documented attributes", async () => {
  const { el } = await custom(
    (toast) =>
      h(Toast.Root, { toast }, () => [
        h(Toast.Title),
        h(Toast.Description),
        h(Toast.Action),
        h(Toast.Close, { label: "Hide" }),
        h(Toast.Progress),
      ]),
    {
      title: "T",
      description: "D",
      action: { label: "Undo", altText: "Undo it" },
    },
  );
  const root = el.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(root.tagName, "LI");
  assert.equal(root.id, "notice-toast-a");
  assert.equal(root.getAttribute("tabindex"), "0");
  assert.equal(root.getAttribute("data-state"), "open");
  assert.equal(part(el, "title").id, "notice-title-a");
  assert.equal(part(el, "description").id, "notice-description-a");
  assert.equal(part(el, "action").getAttribute("type"), "button");
  assert.equal(part(el, "close").getAttribute("aria-label"), "Hide");
  assert.equal(part(el, "progress").getAttribute("aria-hidden"), "true");
  assert.equal(part(el, "progress").getAttribute("data-timer"), "running");
});

test("default content works for a string, a vnode and a function", async () => {
  const s = await custom(
    (toast) => h(Toast.Root, { toast }, () => h(Toast.Title)),
    { title: "Plain" },
  );
  assert.equal(part(s.el, "title").textContent, "Plain");
  cleanup();
  const v = await custom(
    (toast) => h(Toast.Root, { toast }, () => h(Toast.Title)),
    { title: h("b", "Bold") },
  );
  assert.equal(part(v.el, "title").innerHTML, "<b>Bold</b>");
  cleanup();
  const f = await custom(
    (toast) => h(Toast.Root, { toast }, () => h(Toast.Title)),
    { title: () => h("i", "Fn") },
  );
  assert.equal(part(f.el, "title").innerHTML, "<i>Fn</i>");
});

test("a slot overrides the default content", async () => {
  const { el } = await custom(
    (toast) =>
      h(Toast.Root, { toast }, () => h(Toast.Title, null, () => "Override")),
    { title: "T" },
  );
  assert.equal(part(el, "title").textContent, "Override");
});

test("Title and Description with no content render nothing, so labelledby stays absent", async () => {
  const { el } = await custom(
    (toast) =>
      h(Toast.Root, { toast }, () => [h(Toast.Title), h(Toast.Description)]),
    {},
  );
  const root = el.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(el.querySelector("[data-notice-part=title]"), null);
  assert.equal(root.hasAttribute("aria-labelledby"), false);
  assert.equal(root.hasAttribute("aria-describedby"), false);
});

test("labelledby appears only with a Title", async () => {
  const { el } = await custom(
    (toast) => h(Toast.Root, { toast }, () => h(Toast.Title)),
    { title: "T" },
  );
  assert.equal(
    el.querySelector("[data-notice-toast]")?.getAttribute("aria-labelledby"),
    "notice-title-a",
  );
});

test("Action without a record action renders nothing unless given a slot", async () => {
  const { el } = await custom((toast) =>
    h(Toast.Root, { toast }, () => [
      h(Toast.Action, { altText: "x" }),
      h(Toast.Action, { altText: "y", id: "own" }, () => "Go"),
    ]),
  );
  assert.equal(el.querySelectorAll("button").length, 1);
  assert.equal(el.querySelector("#own")?.textContent, "Go");
});

test("Close is hidden for a non-dismissible toast", async () => {
  const { el } = await custom(
    (toast) => h(Toast.Root, { toast }, () => h(Toast.Close)),
    { dismissible: false },
  );
  assert.equal(part(el, "close").hasAttribute("hidden"), true);
  assert.equal(part(el, "close").getAttribute("aria-hidden"), "true");
});

test("`as` and fallthrough attrs reach a part", async () => {
  const { el } = await custom(
    (toast) =>
      h(Toast.Root, { toast, class: "root", "data-extra": "1" }, () =>
        h(Toast.Title, { as: "h3", class: "t" }),
      ),
    { title: "H" },
  );
  assert.equal(
    (el.querySelector("[data-notice-toast]") as HTMLElement).className,
    "root",
  );
  assert.equal(
    el.querySelector("[data-notice-toast]")?.getAttribute("data-extra"),
    "1",
  );
  assert.equal(part(el, "title").tagName, "H3");
  assert.equal(part(el, "title").className, "t");
});

test("Root accepts an id and finds the record itself", async () => {
  const { el } = await custom(
    (toast) =>
      h(Toast.Root, { id: (toast as { id: string }).id }, () => h(Toast.Title)),
    { title: "By id" },
  );
  assert.equal(part(el, "title").textContent, "By id");
});

test("a part outside a region throws a clear error", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.throws(
      () => mountAttached(ToastRoot, { props: { id: "x" } }),
      /\[notice-vue\] <ToastRoot> must be used inside <ToastRegion>/,
    );
    assert.throws(
      () => mountAttached(Toast.Title),
      /\[notice-vue\] <ToastTitle> must be used inside <ToastRegion>/,
    );
  } finally {
    console.warn = warn;
  }
});
