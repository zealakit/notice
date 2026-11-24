import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import BannerBound from "./fixtures/banner-bound.svelte";
import BannerOutside from "./fixtures/banner-outside.svelte";
import { cleanup, mountComponent, settle } from "./support/mount.ts";

afterEach(() => {
  mock.timers.reset();
  cleanup();
});

async function frames(count = 30): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
  await settle();
}
const polite = () =>
  document.querySelector("[data-zealakit-announcer=polite]")?.textContent ?? "";
const banner = () =>
  document.querySelector("[data-notice-banner]") as HTMLElement | null;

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

test("a banner is a region with its label until a Title renders", async () => {
  mountComponent(BannerBound, { label: "Maintenance", titled: false });
  await settle();
  assert.equal(banner()?.getAttribute("role"), "region");
  assert.equal(banner()?.getAttribute("aria-label"), "Maintenance");
  assert.equal(banner()?.hasAttribute("aria-labelledby"), false);
});

test("a Title replaces the label as the accessible name", async () => {
  mountComponent(BannerBound, { label: "Maintenance" });
  await settle();
  assert.equal(banner()?.hasAttribute("aria-label"), false);
  assert.equal(
    banner()?.getAttribute("aria-labelledby"),
    document.querySelector("[data-notice-part=title]")?.id,
  );
});

test("it announces when it opens after mount, not on mount", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { instance } = mountComponent<{ setOpen(v: boolean): void }>(
    BannerBound,
    { label: "Sale" },
  );
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), ""); // present on mount: quiet

  instance.setOpen(false);
  await frames();
  instance.setOpen(true);
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "Big sale. Ends Friday");
  mock.timers.tick(7000);
});

test("announce={false} silences it", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { instance } = mountComponent<{ setOpen(v: boolean): void }>(
    BannerBound,
    { announce: false, open: false },
  );
  await frames();
  instance.setOpen(true);
  await frames();
  mock.timers.tick(100);
  flushFrame();
  assert.equal(polite(), "");
});

test("a part outside Banner.Root names Banner in the error", () => {
  assert.throws(
    () => mountComponent(BannerOutside),
    /<Banner\.Close> must be used inside <Banner\.Root>/,
  );
});
