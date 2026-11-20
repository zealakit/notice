import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertIntent,
  NOTICE_INTENTS,
  resolvePoliteness,
} from "../dist/index.js";

test("resolvePoliteness uses assertive for errors and warnings", () => {
  assert.equal(resolvePoliteness("error"), "assertive");
  assert.equal(resolvePoliteness("warning"), "assertive");
});

test("resolvePoliteness uses polite for every other intent", () => {
  assert.equal(resolvePoliteness("neutral"), "polite");
  assert.equal(resolvePoliteness("info"), "polite");
  assert.equal(resolvePoliteness("success"), "polite");
  assert.equal(resolvePoliteness("loading"), "polite");
});

test("an explicit politeness always wins", () => {
  assert.equal(resolvePoliteness("error", "polite"), "polite");
  assert.equal(resolvePoliteness("success", "assertive"), "assertive");
});

test("every declared intent resolves", () => {
  for (const intent of NOTICE_INTENTS) {
    assert.ok(
      resolvePoliteness(intent) === "polite" ||
        resolvePoliteness(intent) === "assertive",
    );
  }
});

test("assertIntent accepts known intents", () => {
  for (const intent of NOTICE_INTENTS) {
    assert.doesNotThrow(() => assertIntent(intent));
  }
});

test("assertIntent throws a TypeError with the unknown value", () => {
  assert.throws(() => assertIntent("banana"), {
    name: "TypeError",
    message: '[notice-core] Unknown intent "banana".',
  });
  assert.throws(() => assertIntent(42), {
    name: "TypeError",
    message: '[notice-core] Unknown intent "42".',
  });
  assert.throws(() => assertIntent(undefined), {
    name: "TypeError",
    message: '[notice-core] Unknown intent "undefined".',
  });
});
