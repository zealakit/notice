import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import {
  createToastParts,
  getToastPartsSizes,
} from "../dist/toast/toast-parts.js";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

const click = () => new window.Event("click", { cancelable: true }) as never;

function withToast(options = {}, toast = {}) {
  const h = setup(options);
  h.store.add({ id: "a", title: "Saved", ...toast });
  const el = h.toastEl("a");
  return { ...h, el };
}

test("the root exposes the documented attributes and variables", () => {
  const { controller } = withToast(
    { swipeDirection: "left" },
    { intent: "success" },
  );
  const props = controller.getToastProps("a");
  assert.equal(props.attrs.id, "notice-toast-a");
  assert.equal(props.attrs.tabindex, "0");
  assert.equal(props.attrs["data-notice-toast"], "");
  assert.equal(props.attrs["data-state"], "open");
  assert.equal(props.attrs["data-intent"], "success");
  assert.equal(props.attrs["data-index"], "0");
  assert.equal(props.attrs["data-front"], "");
  assert.equal(props.attrs["data-dismissible"], "");
  assert.equal(props.attrs["data-swipe-direction"], "left");
  assert.equal(props.attrs["data-swipe"], undefined);
  assert.equal(props.style?.["--notice-index"], "0");
  assert.equal(props.style?.["--notice-count"], "1");
  assert.equal(props.style?.["--notice-offset"], "0px");
  assert.equal(props.style?.["--notice-swipe-x"], "0px");
  controller.destroy();
});

test("an unknown id is safe and reads as closed", () => {
  const { controller } = setup();
  assert.deepEqual(controller.getToastProps("nope").attrs, {
    "data-state": "closed",
  });
  assert.equal(controller.getTitleProps("nope").attrs["data-state"], "closed");
  assert.equal(controller.getCloseProps("nope").attrs["data-state"], "closed");
  controller.destroy();
});

test("a closing toast reads as closed", () => {
  const { store, controller } = withToast();
  store.dismiss("a");
  assert.equal(controller.getToastProps("a").attrs["data-state"], "closed");
  controller.destroy();
});

test("labelledby and describedby appear once Title and Description register", () => {
  const { controller } = withToast();
  assert.equal(
    controller.getToastProps("a").attrs["aria-labelledby"],
    undefined,
  );
  const title = document.createElement("div");
  const description = document.createElement("div");
  controller.getTitleProps("a").ref?.(title);
  assert.equal(
    controller.getToastProps("a").attrs["aria-labelledby"],
    "notice-title-a",
  );
  assert.equal(
    controller.getToastProps("a").attrs["aria-describedby"],
    undefined,
  );
  controller.getDescriptionProps("a").ref?.(description);
  assert.equal(
    controller.getToastProps("a").attrs["aria-describedby"],
    "notice-description-a",
  );
  assert.equal(controller.getTitleProps("a").attrs.id, "notice-title-a");
  assert.equal(
    controller.getDescriptionProps("a").attrs["data-notice-part"],
    "description",
  );
  controller.getTitleProps("a").ref?.(null);
  assert.equal(
    controller.getToastProps("a").attrs["aria-labelledby"],
    undefined,
  );
  controller.destroy();
});

test("getters are pure within a state and keep ref identity across changes", () => {
  const { store, controller } = withToast();
  const first = controller.getToastProps("a");
  assert.equal(controller.getToastProps("a"), first);
  store.update("a", { title: "again" });
  const second = controller.getToastProps("a");
  assert.notEqual(second, first);
  assert.deepEqual(second.attrs, first.attrs);
  assert.equal(second.ref, first.ref);
  assert.equal(
    controller.getTitleProps("a").ref,
    controller.getTitleProps("a").ref,
  );
  controller.destroy();
});

test("Escape dismisses with reason escape; prevented or non-dismissible does not", () => {
  const { store, controller } = withToast();
  const key = (props: {
    key: string;
    defaultPrevented?: boolean;
    isComposing?: boolean;
  }) => controller.getToastProps("a").on?.keydown?.(props as KeyboardEvent);
  key({ key: "a" });
  key({ key: "Escape", defaultPrevented: true });
  key({ key: "Escape", isComposing: true });
  assert.equal(store.get("a")?.state, "open");
  key({ key: "Escape" });
  assert.equal(store.get("a")?.dismissReason, "escape");
  controller.destroy();

  const locked = withToast({}, { dismissible: false });
  locked.controller
    .getToastProps("a")
    .on?.keydown?.({ key: "Escape" } as KeyboardEvent);
  assert.equal(locked.store.get("a")?.state, "open");
  locked.controller.destroy();
});

test("Action calls the record's onClick, then dismisses unless prevented", () => {
  const calls: string[] = [];
  const { store, controller } = withToast(
    {},
    {
      action: {
        label: "Undo",
        altText: "Undo it",
        onClick: (_e: Event, t: { id: string }) => calls.push(t.id),
      },
    },
  );
  const props = controller.getActionProps("a", { altText: "Undo it" });
  assert.equal(props.attrs.type, "button");
  assert.equal(props.attrs["data-notice-part"], "action");

  const prevented = click();
  (prevented as Event).preventDefault();
  props.on?.click?.(prevented);
  assert.equal(store.get("a")?.state, "open");

  props.on?.click?.(click());
  assert.deepEqual(calls, ["a", "a"]);
  assert.equal(store.get("a")?.dismissReason, "action");
  controller.destroy();
});

test("an empty altText warns once", () => {
  const original = console.warn;
  const messages: string[] = [];
  console.warn = (m: string) => void messages.push(m);
  try {
    const { controller } = withToast();
    controller.getActionProps("a", { altText: "" });
    controller.getActionProps("a", { altText: "" });
    assert.equal(messages.filter((m) => m.includes("altText")).length, 1);
    controller.destroy();
  } finally {
    console.warn = original;
  }
});

test("Close has a label, dismisses with reason close, and hides when not dismissible", () => {
  const { store, controller } = withToast();
  assert.equal(
    controller.getCloseProps("a").attrs["aria-label"],
    "Close notification",
  );
  assert.equal(
    controller.getCloseProps("a", { label: "Dismiss it" }).attrs["aria-label"],
    "Dismiss it",
  );
  assert.equal(controller.getCloseProps("a").attrs.hidden, undefined);
  controller.getCloseProps("a").on?.click?.(click());
  assert.equal(store.get("a")?.dismissReason, "close");
  controller.destroy();

  const locked = withToast({}, { dismissible: false });
  const attrs = locked.controller.getCloseProps("a").attrs;
  assert.equal(attrs.hidden, "");
  assert.equal(attrs["aria-hidden"], "true");
  assert.equal(
    locked.controller.getToastProps("a").attrs["data-dismissible"],
    undefined,
  );
  locked.controller.destroy();
});

test("Progress follows the timer through pause, resume and update", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const { store, controller } = withToast();
  let attrs = controller.getProgressProps("a");
  assert.equal(attrs.attrs["data-notice-part"], "progress");
  assert.equal(attrs.attrs["aria-hidden"], "true");
  assert.equal(attrs.attrs["data-timer"], "running");
  assert.equal(attrs.style?.["--notice-duration"], "1000ms");
  assert.equal(attrs.style?.["--notice-remaining"], "1000ms");
  assert.equal(attrs.style?.["--notice-progress"], "1");

  mock.timers.tick(250);
  store.pause("hover");
  attrs = controller.getProgressProps("a");
  assert.equal(attrs.attrs["data-timer"], "paused");
  assert.equal(attrs.attrs["data-paused"], "");
  assert.equal(attrs.style?.["--notice-remaining"], "750ms");
  assert.equal(attrs.style?.["--notice-progress"], "0.75");

  store.resume("hover");
  assert.equal(controller.getProgressProps("a").attrs["data-timer"], "running");

  store.update("a", { duration: 4000 });
  attrs = controller.getProgressProps("a");
  assert.equal(attrs.style?.["--notice-duration"], "4000ms");
  assert.equal(attrs.style?.["--notice-progress"], "1");
  controller.destroy();
});

test("Progress reads none for a persistent toast", () => {
  const { controller } = withToast({}, { duration: Number.POSITIVE_INFINITY });
  const props = controller.getProgressProps("a");
  assert.equal(props.attrs["data-timer"], "none");
  assert.deepEqual(props.style, {});
  controller.destroy();
});

test("[TEST-NT-04] Escape ignores Safari IME keyCode === 229", () => {
  const { store, controller } = withToast();
  controller.getToastProps("a").on?.keydown?.({
    key: "Escape",
    keyCode: 229,
    isComposing: false,
  } as KeyboardEvent);
  assert.equal(store.get("a")?.state, "open");
  controller.destroy();
});

test("[TEST-NT-01] 1,000 sequential toast open/close cycles leave refs and altTexts empty", () => {
  const memo = new Map<string, unknown>();
  let currentId = "";
  const parts = createToastParts({
    options: () => ({}),
    paused: () => false,
    expanded: () => false,
    record: (id) =>
      id === currentId
        ? {
            id,
            state: "open",
            intent: "neutral",
            title: undefined,
            description: undefined,
            action: undefined,
            meta: undefined,
            dismissible: true,
            duration: 5000,
            politeness: "polite",
            createdAt: 0,
            updatedAt: 0,
            revision: 0,
            dismissReason: undefined,
          }
        : undefined,
    layout: () => ({ index: 0, count: 1, front: true, height: 40, offset: 0 }),
    element: () => undefined,
    timing: () => undefined,
    hasPart: () => true,
    registerToast: () => {},
    registerPart: () => {},
    setActionAltText: () => {},
    dismiss: () => {},
    setSwiping: () => {},
    refresh: () => memo.clear(),
    memo: (key, build) => {
      if (!memo.has(key)) {
        memo.set(key, build());
      }
      return memo.get(key) as never;
    },
  });

  const el = document.createElement("li");
  const titleEl = document.createElement("div");
  const descEl = document.createElement("div");
  const actionEl = document.createElement("button");

  for (let i = 0; i < 1000; i += 1) {
    currentId = `t-${i}`;
    memo.clear();
    const toastProps = parts.getToastProps(currentId);
    const titleProps = parts.getTitleProps(currentId);
    const descProps = parts.getDescriptionProps(currentId);
    const actionProps = parts.getActionProps(currentId, { altText: "Undo" });

    toastProps.ref?.(el);
    titleProps.ref?.(titleEl);
    descProps.ref?.(descEl);
    actionProps.ref?.(actionEl);

    // Simulate toast removed from store before DOM unmount
    currentId = "";
    titleProps.ref?.(null);
    descProps.ref?.(null);
    actionProps.ref?.(null);
    toastProps.ref?.(null);
  }

  const sizes = getToastPartsSizes(parts);
  assert.equal(sizes.refs, 0);
  assert.equal(sizes.altTexts, 0);
  assert.equal(sizes.swipes, 0);
  assert.equal(sizes.trackers, 0);
});
