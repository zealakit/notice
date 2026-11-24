import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { defineComponent, h } from "vue";
import { useAnnounce } from "../dist/index.js";
import { cleanup, mountAttached } from "./support/mount.ts";

afterEach(() => {
  mock.timers.reset();
  cleanup();
});

const polite = () =>
  document.querySelector("[data-zealakit-announcer=polite]")?.textContent ?? "";

function probe() {
  const fns: unknown[] = [];
  const Probe = defineComponent({
    setup() {
      fns.push(useAnnounce());
      return () => h("div");
    },
  });
  return { Probe, fns: fns as ReturnType<typeof useAnnounce>[] };
}

let frameQueue: Array<() => void> = [];
const realRaf = globalThis.requestAnimationFrame;
function flushFrame(): void {
  const queue = frameQueue;
  frameQueue = [];
  for (const run of queue) run();
}
beforeEach(() => {
  frameQueue = [];
  (
    globalThis as unknown as {
      requestAnimationFrame: typeof requestAnimationFrame;
    }
  ).requestAnimationFrame = (callback) => {
    frameQueue.push(() => callback(0));
    return frameQueue.length;
  };
});
afterEach(() => {
  (
    globalThis as unknown as {
      requestAnimationFrame: typeof requestAnimationFrame;
    }
  ).requestAnimationFrame = realRaf;
});

test("it announces through the live region after 100 ms", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { Probe, fns } = probe();
  mountAttached(Probe);
  fns[0]?.("Saved");
  assert.equal(polite(), "");
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "Saved");
  mock.timers.tick(7000);
});

test("assertive messages use the assertive region", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { Probe, fns } = probe();
  mountAttached(Probe);
  fns[0]?.("Failed", { politeness: "assertive" });
  mock.timers.tick(100);
  flushFrame();
  assert.equal(
    document.querySelector("[data-zealakit-announcer=assertive]")?.textContent,
    "Failed",
  );
  mock.timers.tick(7000);
});

test("calls after the component's scope ends are ignored", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { Probe, fns } = probe();
  const wrapper = mountAttached(Probe);
  wrapper.unmount();
  fns[0]?.("too late");
  mock.timers.tick(100);
  flushFrame();
  assert.equal(
    document.querySelector("[data-zealakit-announcer]")?.textContent ?? "",
    "",
  );
});
