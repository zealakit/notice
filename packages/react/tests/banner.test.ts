import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createElement as h } from "react";
import { Banner } from "../dist/index.js";

afterEach(() => {
  mock.timers.reset();
  cleanup();
});

async function frames(count = 30): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await act(() => new Promise<void>((resolve) => setImmediate(resolve)));
  }
}
const polite = () =>
  document.querySelector("[data-zealakit-announcer=polite]")?.textContent ?? "";
const banner = (container: HTMLElement) =>
  container.querySelector("[data-notice-banner]") as HTMLElement | null;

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

test("a banner is a region with its label until a Title renders", () => {
  const view = render(
    h(
      Banner.Root,
      { label: "Maintenance" },
      h(Banner.Description, null, "tonight"),
    ),
  );
  assert.equal(banner(view.container)?.getAttribute("role"), "region");
  assert.equal(
    banner(view.container)?.getAttribute("aria-label"),
    "Maintenance",
  );
  assert.equal(banner(view.container)?.hasAttribute("aria-labelledby"), false);
});

test("a Title replaces the label as the accessible name", () => {
  const view = render(
    h(
      Banner.Root,
      { label: "Maintenance" },
      h(Banner.Title, null, "Downtime tonight"),
    ),
  );
  const el = banner(view.container) as HTMLElement;
  assert.equal(el.hasAttribute("aria-label"), false);
  assert.equal(
    el.getAttribute("aria-labelledby"),
    view.container.querySelector("[data-notice-part=title]")?.id,
  );
});

test("it announces when it opens after mount, not on mount", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const props = { label: "Sale", onOpenChange: () => {} };
  const view = render(
    h(
      Banner.Root,
      { ...props, open: true } as never,
      h(Banner.Title, null, "Big sale"),
    ),
  );
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), ""); // present on mount: quiet

  view.rerender(
    h(
      Banner.Root,
      { ...props, open: false } as never,
      h(Banner.Title, null, "Big sale"),
    ),
  );
  await frames();
  view.rerender(
    h(
      Banner.Root,
      { ...props, open: true } as never,
      h(Banner.Title, null, "Big sale"),
    ),
  );
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "Big sale");
  mock.timers.tick(7000);
});

test("announce={false} silences it", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const props = { label: "Quiet", announce: false, onOpenChange: () => {} };
  const view = render(
    h(
      Banner.Root,
      { ...props, open: false } as never,
      h(Banner.Title, null, "x"),
    ),
  );
  view.rerender(
    h(
      Banner.Root,
      { ...props, open: true } as never,
      h(Banner.Title, null, "x"),
    ),
  );
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "");
});

test("a part outside Banner.Root names Banner in the error", () => {
  const original = console.error;
  console.error = () => {};
  try {
    assert.throws(
      () => render(h(Banner.Close)),
      /<Banner\.Close> must be rendered inside <Banner\.Root>/,
    );
  } finally {
    console.error = original;
  }
});
