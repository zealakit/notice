import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, beforeEach, mock, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { announce } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

const nodes = () =>
  [...document.querySelectorAll("[data-zealakit-announcer]")] as HTMLElement[];
const node = (politeness: string) =>
  document.querySelector<HTMLElement>(
    `[data-zealakit-announcer="${politeness}"]`,
  );

/** Notice merges for 100 ms, then the engine writes on the next frame (setTimeout in tests). */
function flush(): void {
  mock.timers.tick(100);
  mock.timers.tick(1);
}

beforeEach(() => mock.timers.enable({ apis: ["setTimeout"] }));
afterEach(() => {
  mock.timers.tick(100);
  mock.timers.tick(1);
  mock.timers.tick(7000);
  mock.timers.reset();
  resetDom();
});

test("nothing is created before the first announcement", () => {
  assert.equal(nodes().length, 0);
});

test("polite and assertive use the engine's page-wide live regions", () => {
  announce("hello");
  announce("alert!", { politeness: "assertive" });
  flush();

  const polite = node("polite");
  const assertive = node("assertive");
  assert.equal(polite?.getAttribute("aria-live"), "polite");
  assert.equal(polite?.getAttribute("aria-atomic"), "true");
  assert.equal(polite?.getAttribute("role"), null);
  assert.equal(assertive?.getAttribute("aria-live"), "assertive");
  assert.equal(assertive?.getAttribute("role"), null);
  assert.equal(polite?.style.getPropertyValue("position"), "absolute");
  assert.equal(polite?.style.getPropertyValue("width"), "1px");
  assert.equal(polite?.parentElement, document.body);
});

test("regions are lazy and text lands after the 100 ms merge window", () => {
  announce("saved");
  assert.equal(node("polite"), null);
  mock.timers.tick(99);
  assert.equal(node("polite"), null);

  mock.timers.tick(1);
  assert.equal(node("polite")?.textContent, "saved");
});

test("the same message twice is rewritten by the engine", () => {
  announce("same");
  flush();
  assert.equal(node("polite")?.textContent, "same");

  // The engine clears then rewrites within the same timer turn.
  announce("same");
  mock.timers.tick(100);
  mock.timers.tick(1);
  assert.equal(node("polite")?.textContent, "same");
});

test("messages inside the merge window join into one announcement", () => {
  announce("first");
  mock.timers.tick(40);
  announce("second");
  mock.timers.tick(60);
  assert.equal(node("polite")?.textContent, "first. second");
});

test("text clears itself after 7 seconds", () => {
  announce("temporary");
  flush();
  mock.timers.tick(6998);
  assert.equal(node("polite")?.textContent, "temporary");
  mock.timers.tick(2);
  assert.equal(node("polite")?.textContent, "");
});

test("the engine recreates a removed region on the next call", () => {
  announce("one");
  flush();
  const first = node("polite");
  first?.remove();
  announce("two");
  flush();

  const second = node("polite");
  assert.ok(second?.isConnected);
  assert.notEqual(second, first);
  assert.equal(second?.textContent, "two");
});

test("announce is a no-op on the server", () => {
  const entry = pathToFileURL(
    join(fileURLToPath(new URL("../dist", import.meta.url)), "index.js"),
  ).href;
  const out = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `const m = await import(${JSON.stringify(entry)}); m.announce("x"); console.log("ok");`,
    ],
    { encoding: "utf8" },
  );
  assert.equal(out.trim(), "ok");
});

test("numeric browser setTimeout handles do not clobber global announcer burst queue", () => {
  const warnings: string[] = [];
  const origWarn = console.warn;
  const origSetTimeout = globalThis.setTimeout;
  const origClearTimeout = globalThis.clearTimeout;
  const scheduled = new Map<number, { fn: () => void; delay: number }>();
  let nextTimer = 1;

  console.warn = (msg: string) => warnings.push(String(msg));
  (globalThis as { setTimeout: unknown }).setTimeout = (
    fn: () => void,
    delay = 0,
  ): number => {
    const id = nextTimer++;
    scheduled.set(id, { fn, delay });
    return id;
  };
  (globalThis as { clearTimeout: unknown }).clearTimeout = (id: number) => {
    scheduled.delete(id);
  };

  try {
    announce("alpha");
    announce("beta");
    assert.equal(warnings.length, 0);
    for (const [id, entry] of [...scheduled.entries()]) {
      if (entry.delay <= 100) {
        scheduled.delete(id);
        entry.fn();
      }
    }
    for (const [id, entry] of [...scheduled.entries()]) {
      if (entry.delay <= 100) {
        scheduled.delete(id);
        entry.fn();
      }
    }
    assert.equal(node("polite")?.textContent, "alpha. beta");
  } finally {
    console.warn = origWarn;
    (globalThis as { setTimeout: unknown }).setTimeout = origSetTimeout;
    (globalThis as { clearTimeout: unknown }).clearTimeout = origClearTimeout;
  }
});

test("announce recovers when global announcer state is null", () => {
  const origWarn = console.warn;
  console.warn = () => {};
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/announcer");

  try {
    store[key] = null;
    assert.doesNotThrow(() => announce("recovered"));
    flush();
    assert.equal(node("polite")?.textContent, "recovered");
  } finally {
    console.warn = origWarn;
    delete store[key];
  }
});

test("announce recovers when channel.write is corrupted to null and normalizes invalid politeness", () => {
  const origWarn = console.warn;
  console.warn = () => {};
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/announcer");

  try {
    store[key] = {
      polite: { queue: [], write: null },
      assertive: { queue: [], write: undefined },
    };
    announce("after-null-write");
    flush();
    assert.equal(node("polite")?.textContent, "after-null-write");

    announce("bad-politeness", {
      politeness: "invalid" as unknown as "polite",
    });
    flush();
    assert.equal(node("polite")?.textContent, "bad-politeness");
  } finally {
    console.warn = origWarn;
    delete store[key];
  }
});
