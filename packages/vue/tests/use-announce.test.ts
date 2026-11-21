import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { defineComponent, h } from "vue";
import { useAnnounce } from "../dist/index.js";
import { cleanup, mountAttached } from "./support/mount.ts";

afterEach(() => {
  mock.timers.reset();
  cleanup();
});

const polite = () =>
  document.querySelector("[data-notice-announcer=polite]")?.textContent ?? "";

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

test("it announces through the live region after 100 ms", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { Probe, fns } = probe();
  mountAttached(Probe);
  fns[0]?.("Saved");
  assert.equal(polite(), "");
  mock.timers.tick(100);
  assert.equal(polite(), "Saved");
  mock.timers.tick(7000);
});

test("assertive messages use the assertive region", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { Probe, fns } = probe();
  mountAttached(Probe);
  fns[0]?.("Failed", { politeness: "assertive" });
  mock.timers.tick(100);
  assert.equal(
    document.querySelector("[data-notice-announcer=assertive]")?.textContent,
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
  assert.equal(
    document.querySelector("[data-notice-announcer]")?.textContent ?? "",
    "",
  );
});
