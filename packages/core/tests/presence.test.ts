import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { EXIT_TIMEOUT, waitForExit } from "../dist/presence/index.js";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

const off = {
  enabled: false,
  duration: 0,
  delay: 0,
  easing: "linear",
} as const;
const on = {
  enabled: true,
  duration: 100,
  delay: 0,
  easing: "linear",
} as const;

type Fake = {
  effect: { getComputedTiming: () => { endTime: number } };
  finished: Promise<unknown>;
};

function animations(el: HTMLElement, list: Fake[]) {
  (el as unknown as { getAnimations: () => Fake[] }).getAnimations = () => list;
}
const finite = (finished: Promise<unknown>): Fake => ({
  effect: { getComputedTiming: () => ({ endTime: 100 }) },
  finished,
});
const infinite = (): Fake => ({
  effect: { getComputedTiming: () => ({ endTime: Number.POSITIVE_INFINITY }) },
  finished: new Promise(() => {}),
});

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

test("waits for finite animations to finish", async () => {
  const el = document.createElement("div");
  let done = false;
  let release!: () => void;
  animations(el, [finite(new Promise((r) => (release = () => r(null))))]);
  const promise = waitForExit(el, off).then(() => {
    done = true;
  });
  await Promise.resolve();
  assert.equal(done, false);
  release();
  await promise;
  assert.equal(done, true);
});

test("infinite animations are ignored", async () => {
  const el = document.createElement("div");
  animations(el, [infinite()]);
  await waitForExit(el, off);
});

test("an element without getAnimations resolves at once", async () => {
  await waitForExit(document.createElement("div"), off);
});

test("a rejected animation does not block the exit", async () => {
  const el = document.createElement("div");
  animations(el, [finite(Promise.reject(new Error("cancelled")))]);
  await waitForExit(el, off);
});

test("a stuck animation is capped at EXIT_TIMEOUT", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const el = document.createElement("div");
  animations(el, [finite(new Promise(() => {}))]);
  let done = false;
  const promise = waitForExit(el, off).then(() => {
    done = true;
  });
  mock.timers.tick(EXIT_TIMEOUT - 1);
  await Promise.resolve();
  assert.equal(done, false);
  mock.timers.tick(1);
  await promise;
  assert.equal(done, true);
});

test("an enabled built-in animation uses the runner", async () => {
  const calls: string[] = [];
  await waitForExit(document.createElement("div"), on, async (_el, phase) => {
    calls.push(phase);
  });
  assert.deepEqual(calls, ["exit"]);
});

test("enabled without a runner falls back to CSS animations", async () => {
  await waitForExit(document.createElement("div"), on);
});

beforeEach(() => {});

test("the controller removes a closing toast after its exit", async () => {
  const { store, controller, toastEl } = setup();
  store.add({ id: "a" });
  const el = toastEl("a");
  let release!: () => void;
  animations(el, [finite(new Promise((r) => (release = () => r(null))))]);
  store.dismiss("a");
  assert.equal(store.get("a")?.state, "closing");
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(store.get("a")?.state, "closing"); // still animating
  release();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(store.get("a"), undefined);
  controller.destroy();
});

test("unregistering mid-exit removes the toast immediately", async () => {
  const { store, controller, toastEl } = setup();
  store.add({ id: "a" });
  const el = toastEl("a");
  animations(el, [finite(new Promise(() => {}))]);
  store.dismiss("a");
  await new Promise((resolve) => setTimeout(resolve, 60));
  controller.registerToast("a", null);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(store.get("a"), undefined);
  controller.destroy();
});

test("a closing toast with no registered root is removed after a frame", async () => {
  const { store, controller } = setup();
  store.add({ id: "ghost" });
  store.dismiss("ghost");
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(store.get("ghost"), undefined);
  controller.destroy();
});

test("the built-in enter runs on register and exit runs through the runner", async () => {
  const calls: string[] = [];
  const { store, controller, toastEl } = setup(
    { animation: true },
    { runAnimation: async (_el, phase) => void calls.push(phase) },
  );
  store.add({ id: "a" });
  toastEl("a");
  assert.deepEqual(calls, ["enter"]);
  store.dismiss("a");
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.deepEqual(calls, ["enter", "exit"]);
  assert.equal(store.get("a"), undefined);
  controller.destroy();
});
