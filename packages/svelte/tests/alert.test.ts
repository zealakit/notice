import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import AlertBound from "./fixtures/alert-bound.svelte";
import AlertFree from "./fixtures/alert-free.svelte";
import AlertOutside from "./fixtures/alert-outside.svelte";
import AlertReset from "./fixtures/alert-reset.svelte";
import { cleanup, mountComponent, settle, sleep } from "./support/mount.ts";

afterEach(cleanup);

const root = () =>
  document.querySelector("[data-notice-alert]") as HTMLElement | null;
const click = (selector: string) =>
  (document.querySelector(selector) as HTMLElement).click();
const close = () => click("[data-notice-part=close]");

test("role follows intent and politeness", () => {
  const roleOf = (props: Record<string, unknown>) => {
    mountComponent(AlertFree, props);
    const role = root()?.getAttribute("role");
    cleanup();
    return role;
  };
  assert.equal(roleOf({ intent: "error" }), "alert");
  assert.equal(roleOf({ intent: "warning" }), "alert");
  assert.equal(roleOf({ intent: "info" }), "status");
  assert.equal(roleOf({}), "status");
  assert.equal(roleOf({ intent: "info", politeness: "assertive" }), "alert");
  assert.equal(roleOf({ intent: "error", politeness: "polite" }), "status");
});

test("labelledby and describedby follow the rendered Title and Description", async () => {
  mountComponent(AlertFree);
  await settle();
  const el = root() as HTMLElement;
  assert.equal(
    el.getAttribute("aria-labelledby"),
    document.querySelector("[data-notice-part=title]")?.id,
  );
  assert.equal(
    el.getAttribute("aria-describedby"),
    document.querySelector("[data-notice-part=description]")?.id,
  );
  assert.equal(el.hasAttribute("data-dismissible"), true);
  assert.equal(el.getAttribute("data-state"), "open");
});

test("uncontrolled: Close reports reason close, then unmounts after the exit", async () => {
  const changes: [boolean, string][] = [];
  mountComponent(AlertFree, {
    onOpenChange: (open: boolean, reason: string) =>
      void changes.push([open, reason]),
  });
  await settle();
  close();
  await settle();
  assert.deepEqual(changes, [[false, "close"]]);
  assert.equal(root()?.getAttribute("data-state"), "closed");
  await sleep(60);
  await settle();
  assert.equal(root(), null);
});

test("defaultOpen: false renders nothing", () => {
  mountComponent(AlertFree, { defaultOpen: false });
  assert.equal(root(), null);
});

test("bind:open round trip: closing writes the parent, setting it reopens", async () => {
  const changes: [boolean, string][] = [];
  const { instance } = mountComponent<{
    isOpen(): boolean;
    setOpen(v: boolean): void;
  }>(AlertBound, {
    onOpenChange: (open: boolean, reason: string) =>
      void changes.push([open, reason]),
  });
  await settle();
  assert.equal(instance.isOpen(), true);
  close();
  await settle();
  assert.equal(instance.isOpen(), false);
  assert.deepEqual(changes, [[false, "close"]]);
  await sleep(60);
  await settle();
  assert.equal(root(), null);

  instance.setOpen(true);
  await settle();
  assert.notEqual(root(), null);
});

test("forceMount keeps a closed alert in the DOM, hidden", async () => {
  mountComponent(AlertFree, { forceMount: true });
  await settle();
  close();
  await sleep(60);
  await settle();
  assert.equal(root()?.hasAttribute("hidden"), true);
  assert.equal(root()?.getAttribute("data-state"), "closed");
});

test("a timed alert closes with reason timeout", async () => {
  const changes: string[] = [];
  mountComponent(AlertFree, {
    duration: 60,
    onOpenChange: (_o: boolean, reason: string) => void changes.push(reason),
  });
  await settle();
  await sleep(200);
  assert.deepEqual(changes, ["timeout"]);
});

test("Progress reflects the timer and hovering pauses it", async () => {
  mountComponent(AlertFree, { duration: 60_000 });
  await settle();
  const progress = () =>
    document.querySelector("[data-notice-part=progress]") as HTMLElement;
  assert.equal(progress().getAttribute("data-timer"), "running");
  assert.equal(
    progress().style.getPropertyValue("--notice-duration"),
    "60000ms",
  );
  (root() as HTMLElement).dispatchEvent(new window.Event("pointerenter"));
  await settle();
  assert.equal(progress().getAttribute("data-timer"), "paused");
  assert.equal(root()?.hasAttribute("data-paused"), true);
  (root() as HTMLElement).dispatchEvent(new window.Event("pointerleave"));
  await settle();
  assert.equal(progress().getAttribute("data-timer"), "running");
});

test("Progress reads none without a duration", async () => {
  mountComponent(AlertFree);
  await settle();
  assert.equal(
    document
      .querySelector("[data-notice-part=progress]")
      ?.getAttribute("data-timer"),
    "none",
  );
});

test("Action never closes by itself", async () => {
  mountComponent(AlertBound);
  await settle();
  click("[data-testid=action]");
  await settle();
  assert.equal(root()?.getAttribute("data-state"), "open");
});

test("the exit finishes before the alert unmounts", async () => {
  let release!: () => void;
  mountComponent(AlertFree);
  await settle();
  (root() as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((r) => (release = () => r(null))),
    },
  ];
  close();
  await sleep(60);
  await settle();
  assert.notEqual(root(), null);
  release();
  await sleep(30);
  await settle();
  assert.equal(root(), null);
});

test("the children snippet receives { open, paused }", async () => {
  mountComponent(AlertBound);
  await settle();
  assert.equal(
    document.querySelector("[data-scope]")?.getAttribute("data-scope"),
    "true/false",
  );
});

test("`as` and rest attributes reach the root", async () => {
  mountComponent(AlertFree, { as: "section", class: "k", "data-mine": "" });
  await settle();
  const el = root() as HTMLElement;
  assert.equal(el.tagName, "SECTION");
  assert.equal(el.className, "k");
  assert.equal(el.hasAttribute("data-mine"), true);
});

test("a part outside Alert.Root throws a clear error", () => {
  assert.throws(
    () => mountComponent(AlertOutside),
    /\[notice-svelte\] <Alert\.Title> must be used inside <Alert\.Root>/,
  );
});

test("an option set back to undefined returns to its default", async () => {
  mountComponent(AlertReset);
  await settle();
  assert.equal(root()?.getAttribute("role"), "alert");

  click("#reset");
  await settle();

  assert.equal(root()?.getAttribute("role"), "status");
});
