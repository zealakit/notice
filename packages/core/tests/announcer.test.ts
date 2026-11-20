import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, beforeEach, mock, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { announce } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

const nodes = () =>
  [...document.querySelectorAll("[data-notice-announcer]")] as HTMLElement[];
const node = (politeness: string) =>
  nodes().find((n) => n.dataset.noticeAnnouncer === politeness);

beforeEach(() => mock.timers.enable({ apis: ["setTimeout"] }));
afterEach(() => {
  // Let pending write/clear timers finish so channel state is idle for the next test.
  mock.timers.tick(100);
  mock.timers.tick(7000);
  mock.timers.reset();
  resetDom();
});

test("nothing is created before the first announcement", () => {
  assert.equal(nodes().length, 0);
});

test("polite and assertive messages use their own permanent live regions", () => {
  announce("hello");
  announce("alert!", { politeness: "assertive" });
  const polite = node("polite");
  const assertive = node("assertive");
  assert.equal(polite?.getAttribute("aria-live"), "polite");
  assert.equal(polite?.getAttribute("aria-atomic"), "true");
  assert.equal(polite?.getAttribute("role"), "status");
  assert.equal(assertive?.getAttribute("aria-live"), "assertive");
  assert.equal(assertive?.getAttribute("role"), "alert");
  assert.match(polite?.getAttribute("style") ?? "", /clip:rect\(0 0 0 0\)/);
  assert.equal(polite?.parentElement, document.body);
});

test("text is written after 100 ms, not before", () => {
  announce("saved");
  assert.equal(node("polite")?.textContent, "");
  mock.timers.tick(99);
  assert.equal(node("polite")?.textContent, "");
  mock.timers.tick(1);
  assert.equal(node("polite")?.textContent, "saved");
});

test("the same message twice is read twice (cleared in between)", () => {
  announce("same");
  mock.timers.tick(100);
  assert.equal(node("polite")?.textContent, "same");
  announce("same");
  assert.equal(node("polite")?.textContent, "");
  mock.timers.tick(100);
  assert.equal(node("polite")?.textContent, "same");
});

test("messages inside the window merge", () => {
  announce("first");
  mock.timers.tick(40);
  announce("second");
  mock.timers.tick(60);
  assert.equal(node("polite")?.textContent, "first. second");
});

test("text clears itself after 7 seconds", () => {
  announce("temporary");
  mock.timers.tick(100);
  mock.timers.tick(6999);
  assert.equal(node("polite")?.textContent, "temporary");
  mock.timers.tick(1);
  assert.equal(node("polite")?.textContent, "");
});

test("removed nodes are re-appended on the next call", () => {
  announce("one");
  mock.timers.tick(100);
  const first = node("polite");
  first?.remove();
  announce("two");
  mock.timers.tick(100);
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
