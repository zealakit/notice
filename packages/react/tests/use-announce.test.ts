import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createElement as h } from "react";
import { useAnnounce } from "../dist/index.js";

afterEach(() => {
  mock.timers.reset();
  cleanup();
});

const polite = () =>
  document.querySelector("[data-zealakit-announcer=polite]")?.textContent ?? "";

function Probe({
  onAnnounce,
}: {
  onAnnounce: (fn: ReturnType<typeof useAnnounce>) => void;
}) {
  onAnnounce(useAnnounce());
  return null;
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

test("the function has a stable identity across renders", () => {
  const seen: unknown[] = [];
  const view = render(h(Probe, { onAnnounce: (fn) => void seen.push(fn) }));
  view.rerender(h(Probe, { onAnnounce: (fn) => void seen.push(fn) }));
  view.rerender(h(Probe, { onAnnounce: (fn) => void seen.push(fn) }));
  assert.equal(new Set(seen).size, 1);
});

test("it announces through the live region after 100 ms", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let announce!: ReturnType<typeof useAnnounce>;
  render(
    h(Probe, {
      onAnnounce: (fn) => {
        announce = fn;
      },
    }),
  );
  act(() => announce("Saved"));
  assert.equal(polite(), "");
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "Saved");
  mock.timers.tick(7000);
});

test("assertive messages use the assertive region", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let announce!: ReturnType<typeof useAnnounce>;
  render(
    h(Probe, {
      onAnnounce: (fn) => {
        announce = fn;
      },
    }),
  );
  act(() => announce("Failed", { politeness: "assertive" }));
  mock.timers.tick(100);
  flushFrame();
  assert.equal(
    document.querySelector("[data-zealakit-announcer=assertive]")?.textContent,
    "Failed",
  );
  mock.timers.tick(7000);
});

test("calls after unmount are ignored", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let announce!: ReturnType<typeof useAnnounce>;
  const view = render(
    h(Probe, {
      onAnnounce: (fn) => {
        announce = fn;
      },
    }),
  );
  view.unmount();
  announce("too late");
  mock.timers.tick(100);
  flushFrame();
  assert.equal(
    document.querySelector("[data-zealakit-announcer]")?.textContent ?? "",
    "",
  );
});
