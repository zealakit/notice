import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { h, nextTick } from "vue";
import { Alert } from "../dist/index.js";
import { cleanup, mountAttached, settle, sleep } from "./support/mount.ts";

afterEach(cleanup);

const content = () => [
  h(Alert.Title, null, () => "Heads up"),
  h(Alert.Description, null, () => "Check it"),
  h(Alert.Close),
];
function alert(
  props: Record<string, unknown> = {},
  slot: () => unknown = content,
) {
  return mountAttached(Alert.Root, {
    props,
    slots: { default: slot },
    attachTo: document.body,
  });
}
const root = () =>
  document.querySelector("[data-notice-alert]") as HTMLElement | null;

test("role follows intent and politeness", () => {
  const roleOf = (props: Record<string, unknown>) => {
    alert(props);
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
  alert();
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
});

test("uncontrolled: Close emits update:open and openChange with reason close, then unmounts after the exit", async () => {
  const wrapper = alert();
  await settle();
  (document.querySelector("[data-notice-part=close]") as HTMLElement).click();
  await nextTick(); // one render: closed, still mounted while it exits
  assert.deepEqual(wrapper.emitted("update:open"), [[false]]);
  assert.deepEqual(wrapper.emitted("openChange"), [[false, "close"]]);
  assert.equal(root()?.getAttribute("data-state"), "closed");
  await sleep(60);
  await settle();
  assert.equal(root(), null);
});

test("defaultOpen: false renders nothing", () => {
  alert({ defaultOpen: false });
  assert.equal(root(), null);
});

test("v-model:open round trip: controlled until the parent updates", async () => {
  const wrapper = alert({ open: true });
  wrapper.setProps({
    "onUpdate:open": (value: boolean) => wrapper.setProps({ open: value }),
  } as never);
  await settle();
  (document.querySelector("[data-notice-part=close]") as HTMLElement).click();
  await settle();
  // The parent applied update:open(false) → the alert exits and unmounts.
  assert.deepEqual(wrapper.emitted("update:open"), [[false]]);
  await sleep(60);
  await settle();
  assert.equal(root(), null);

  await wrapper.setProps({ open: true });
  await settle();
  assert.notEqual(root(), null);
});

test("controlled without a listener: the alert stays open", async () => {
  const wrapper = alert({ open: true });
  await settle();
  (document.querySelector("[data-notice-part=close]") as HTMLElement).click();
  await settle();
  assert.deepEqual(wrapper.emitted("openChange"), [[false, "close"]]);
  assert.equal(root()?.getAttribute("data-state"), "open");
});

test("forceMount keeps a closed alert in the DOM, hidden", async () => {
  alert({ forceMount: true });
  await settle();
  (document.querySelector("[data-notice-part=close]") as HTMLElement).click();
  await sleep(60);
  await settle();
  assert.equal(root()?.hasAttribute("hidden"), true);
  assert.equal(root()?.getAttribute("data-state"), "closed");
});

test("a timed alert closes with reason timeout", async () => {
  const wrapper = alert({ duration: 60 });
  await settle();
  await sleep(200);
  assert.deepEqual(wrapper.emitted("openChange"), [[false, "timeout"]]);
});

test("Progress reflects the timer and hovering pauses it", async () => {
  alert({ duration: 60_000 }, () => [
    h(Alert.Title, null, () => "t"),
    h(Alert.Progress),
  ]);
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

test("Action never closes by itself", async () => {
  let clicks = 0;
  alert({}, () =>
    h(
      Alert.Action,
      {
        onClick: () => {
          clicks += 1;
        },
      },
      () => "Retry",
    ),
  );
  await settle();
  (document.querySelector("[data-notice-part=action]") as HTMLElement).click();
  assert.equal(clicks, 1);
  assert.equal(root()?.getAttribute("data-state"), "open");
});

test("the exit finishes before the alert unmounts", async () => {
  let release!: () => void;
  alert();
  await settle();
  (root() as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((r) => (release = () => r(null))),
    },
  ];
  (document.querySelector("[data-notice-part=close]") as HTMLElement).click();
  await sleep(60);
  await settle();
  assert.notEqual(root(), null);
  release();
  await sleep(30);
  await settle();
  assert.equal(root(), null);
});

test("the default slot receives { open, paused }", async () => {
  let scope: unknown;
  mountAttached(Alert.Root, {
    slots: {
      default: (s: unknown) => {
        scope = s;
        return h("span", "x");
      },
    },
  });
  await settle();
  assert.deepEqual(scope, { open: true, paused: false });
});

test("`as`, class and attrs reach the root", () => {
  mountAttached(Alert.Root, {
    props: { as: "section" },
    attrs: { class: "k", "data-mine": "" },
    slots: { default: () => h(Alert.Title, null, () => "x") },
  });
  const el = root() as HTMLElement;
  assert.equal(el.tagName, "SECTION");
  assert.equal(el.className, "k");
  assert.equal(el.hasAttribute("data-mine"), true);
});

test("a part outside Alert.Root throws a clear error", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.throws(
      () => mountAttached(Alert.Title),
      /\[notice-vue\] <AlertTitle> must be used inside <AlertRoot>/,
    );
  } finally {
    console.warn = warn;
  }
});

test("an option set back to undefined returns to its default", async () => {
  const wrapper = alert({ intent: "error" });
  await settle();
  assert.equal(root()?.getAttribute("role"), "alert");

  await wrapper.setProps({ intent: undefined } as never);
  await settle();

  assert.equal(root()?.getAttribute("role"), "status");
});
