import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { flushSync } from "svelte";
import { createToastStore } from "../dist/index.js";
import ContentSnippet from "./fixtures/content-snippet.svelte";
import PartsOverride from "./fixtures/parts-override.svelte";
import Parts from "./fixtures/parts.svelte";
import RootNoId from "./fixtures/root-no-id.svelte";
import RootOutside from "./fixtures/root-outside.svelte";
import TitleOutside from "./fixtures/title-outside.svelte";
import { cleanup, mountComponent, settle } from "./support/mount.ts";

afterEach(cleanup);

const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-notice-part=${name}]`) as HTMLElement;

async function mountParts(
  record: Record<string, unknown>,
  props: Record<string, unknown> = {},
  component: unknown = Parts,
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const view = mountComponent(component, { store, ...props });
  store.add({ id: "a", ...record } as never);
  await settle();
  return { store, ...view };
}

test("every part carries its documented attributes", async () => {
  const { target } = await mountParts(
    {
      title: "T",
      description: "D",
      action: { label: "Undo", altText: "Undo it" },
    },
    { closeLabel: "Hide" },
  );
  const root = target.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(root.tagName, "LI");
  assert.equal(root.id, "notice-toast-a");
  assert.equal(root.getAttribute("tabindex"), "0");
  assert.equal(root.getAttribute("data-state"), "open");
  assert.equal(part(target, "title").id, "notice-title-a");
  assert.equal(part(target, "description").id, "notice-description-a");
  assert.equal(part(target, "action").getAttribute("type"), "button");
  assert.equal(part(target, "close").getAttribute("aria-label"), "Hide");
  assert.equal(part(target, "progress").getAttribute("aria-hidden"), "true");
  assert.equal(part(target, "progress").getAttribute("data-timer"), "running");
});

test("default content comes from the record; class and attrs pass through", async () => {
  const { target } = await mountParts({
    title: "Plain",
    description: "D",
    action: { label: "Go", altText: "go" },
  });
  const root = target.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(root.className, "root");
  assert.equal(root.getAttribute("data-extra"), "1");
  assert.equal(part(target, "title").className, "t");
  assert.equal(part(target, "title").textContent, "Plain");
  assert.equal(part(target, "action").textContent, "Go");
});

test("a snippet works as toast content", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const { instance, target } = mountComponent(ContentSnippet, { store });
  (instance as unknown as { add(): void }).add();
  await settle();
  assert.equal(
    part(target, "title").innerHTML.replace(/<!---->|<!--.*?-->/g, ""),
    "<b>Bold</b>",
  );
});

test("children override the default content; `as` and altText props work", async () => {
  const { target } = await mountParts(
    { title: "T", description: "D", action: { label: "Undo", altText: "rec" } },
    {},
    PartsOverride,
  );
  assert.equal(part(target, "title").textContent, "Override");
  assert.equal(part(target, "description").tagName, "P");
  assert.equal(part(target, "description").textContent, "D");
  assert.equal(part(target, "action").textContent, "Go");
});

test("Title and Description with no content render nothing, so labelledby stays absent", async () => {
  const { target } = await mountParts({});
  const root = target.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(target.querySelector("[data-notice-part=title]"), null);
  assert.equal(target.querySelector("[data-notice-part=description]"), null);
  assert.equal(root.hasAttribute("aria-labelledby"), false);
  assert.equal(root.hasAttribute("aria-describedby"), false);
  assert.equal(target.querySelector("[data-notice-part=action]"), null);
});

test("labelledby appears only with a Title", async () => {
  const { target } = await mountParts({ title: "T" });
  assert.equal(
    target
      .querySelector("[data-notice-toast]")
      ?.getAttribute("aria-labelledby"),
    "notice-title-a",
  );
});

test("Close is hidden for a non-dismissible toast", async () => {
  const { target } = await mountParts({ title: "T", dismissible: false });
  assert.equal(part(target, "close").hasAttribute("hidden"), true);
  assert.equal(part(target, "close").getAttribute("aria-hidden"), "true");
});

test("Root finds the record by id", async () => {
  const { target } = await mountParts({ title: "By id" }, {}, PartsOverride);
  assert.equal(target.querySelectorAll("li").length, 1);
});

test("a part outside a region throws a clear error", () => {
  assert.throws(
    () => mountComponent(RootOutside),
    /\[notice-svelte\] <Toast\.Root> must be used inside <ToastRegion>/,
  );
  assert.throws(
    () => mountComponent(TitleOutside),
    /\[notice-svelte\] <Toast\.Title> must be used inside <ToastRegion>/,
  );
});

test("Root without a toast or id throws", () => {
  const store = createToastStore<never>({ duration: 60_000 });
  mountComponent(RootNoId, { store });
  store.add({});
  assert.throws(() => flushSync(), /needs a `toast` or an `id`/);
});
