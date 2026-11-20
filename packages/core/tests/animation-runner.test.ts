import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { normalizeAnimationConfig, runNoticeAnimation } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

const config = normalizeAnimationConfig({
  duration: 200,
  delay: 10,
  easing: "linear",
});

type Call = {
  keyframes: Record<string, unknown>[];
  options: Record<string, unknown>;
};

function animated(finished: Promise<unknown> = Promise.resolve()) {
  const calls: Call[] = [];
  const el = document.createElement("div");
  (el as unknown as { animate: unknown }).animate = (
    keyframes: Call["keyframes"],
    options: Call["options"],
  ) => {
    calls.push({ keyframes, options });
    return { finished };
  };
  return { el, calls };
}

const matchMedia = (matches: boolean) =>
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches }),
  });

afterEach(() => {
  Reflect.deleteProperty(window, "matchMedia");
  resetDom();
});

test("enter and exit keyframes per slideFrom", async () => {
  const offsets = {
    top: "0 -8px",
    bottom: "0 8px",
    left: "-8px 0",
    right: "8px 0",
  } as const;
  for (const [slideFrom, offset] of Object.entries(offsets)) {
    const { el, calls } = animated();
    await runNoticeAnimation(el, "enter", config, {
      slideFrom: slideFrom as keyof typeof offsets,
    });
    await runNoticeAnimation(el, "exit", config, {
      slideFrom: slideFrom as keyof typeof offsets,
    });
    assert.deepEqual(calls[0]?.keyframes, [
      { opacity: 0, translate: offset },
      { opacity: 1, translate: "0 0" },
    ]);
    assert.deepEqual(calls[1]?.keyframes, [
      { opacity: 1, translate: "0 0" },
      { opacity: 0, translate: offset },
    ]);
  }
});

test("none fades only, and options come from the config", async () => {
  const { el, calls } = animated();
  await runNoticeAnimation(el, "enter", config);
  assert.deepEqual(calls[0]?.keyframes, [{ opacity: 0 }, { opacity: 1 }]);
  assert.deepEqual(calls[0]?.options, {
    duration: 200,
    delay: 10,
    easing: "linear",
    fill: "backwards",
  });
  await runNoticeAnimation(el, "exit", config);
  assert.equal(calls[1]?.options.fill, "both");
});

test("reduced motion skips the animation", async () => {
  matchMedia(true);
  const { el, calls } = animated();
  await runNoticeAnimation(el, "exit", config, { slideFrom: "top" });
  assert.equal(calls.length, 0);
  matchMedia(false);
  await runNoticeAnimation(el, "exit", config);
  assert.equal(calls.length, 1);
});

test("a missing animate resolves immediately", async () => {
  await runNoticeAnimation(document.createElement("div"), "exit", config);
});

test("a cancelled animation still resolves", async () => {
  const { el } = animated(Promise.reject(new Error("cancelled")));
  await runNoticeAnimation(el, "exit", config);
});

test("the region awaits the built-in exit before removing the toast", async () => {
  const h = setup({ animation: { duration: 100 } }, {}, {});
  let release!: () => void;
  const { el, calls } = animated(
    new Promise((resolve) => (release = () => resolve(null))),
  );
  h.store.add({ id: "a" });
  const root = h.toastEl("a");
  (root as unknown as { animate: unknown }).animate = (
    el as unknown as { animate: unknown }
  ).animate;
  h.store.dismiss("a", "swipe");
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(h.store.get("a")?.state, "closing");
  assert.equal(calls.at(-1)?.keyframes[1]?.translate, "8px 0"); // swiped right → slides right
  release();
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(h.store.get("a"), undefined);
  h.controller.destroy();
});
