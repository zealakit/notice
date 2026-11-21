import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { h } from "vue";
import { Banner } from "../dist/index.js";
import { cleanup, mountAttached, settle } from "./support/mount.ts";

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
  document.querySelector("[data-notice-announcer=polite]")?.textContent ?? "";
const banner = () =>
  document.querySelector("[data-notice-banner]") as HTMLElement | null;

test("a banner is a region with its label until a Title renders", async () => {
  mountAttached(Banner.Root, {
    props: { label: "Maintenance" },
    slots: { default: () => h(Banner.Description, null, () => "tonight") },
  });
  await settle();
  assert.equal(banner()?.getAttribute("role"), "region");
  assert.equal(banner()?.getAttribute("aria-label"), "Maintenance");
  assert.equal(banner()?.hasAttribute("aria-labelledby"), false);
});

test("a Title replaces the label as the accessible name", async () => {
  mountAttached(Banner.Root, {
    props: { label: "Maintenance" },
    slots: { default: () => h(Banner.Title, null, () => "Downtime tonight") },
  });
  await settle();
  assert.equal(banner()?.hasAttribute("aria-label"), false);
  assert.equal(
    banner()?.getAttribute("aria-labelledby"),
    document.querySelector("[data-notice-part=title]")?.id,
  );
});

test("it announces when it opens after mount, not on mount", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const wrapper = mountAttached(Banner.Root, {
    props: { open: true, label: "Sale" },
    slots: { default: () => h(Banner.Title, null, () => "Big sale") },
  });
  await frames();
  mock.timers.tick(100);
  assert.equal(polite(), "");

  await wrapper.setProps({ open: false });
  await frames();
  await wrapper.setProps({ open: true });
  await frames();
  mock.timers.tick(100);
  assert.equal(polite(), "Big sale");
  mock.timers.tick(7000);
});

test("announce=false silences it", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const wrapper = mountAttached(Banner.Root, {
    props: { open: false, label: "Quiet", announce: false },
    slots: { default: () => h(Banner.Title, null, () => "x") },
  });
  await wrapper.setProps({ open: true });
  await frames();
  mock.timers.tick(100);
  assert.equal(polite(), "");
});

test("a part outside Banner.Root names Banner in the error", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.throws(
      () => mountAttached(Banner.Close),
      /<BannerClose> must be used inside <BannerRoot>/,
    );
  } finally {
    console.warn = warn;
  }
});
