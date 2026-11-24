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
