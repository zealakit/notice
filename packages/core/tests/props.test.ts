import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeProps } from "../dist/index.js";

test("later attrs and styles win", () => {
  const merged = mergeProps(
    { attrs: { role: "a", id: "x" }, style: { "--a": "1", "--b": "1" } },
    { attrs: { role: "b" }, style: { "--b": "2" } },
  );
  assert.deepEqual(merged.attrs, { role: "b", id: "x" });
  assert.deepEqual(merged.style, { "--a": "1", "--b": "2" });
});

test("aria id lists are space-joined and de-duplicated", () => {
  const merged = mergeProps(
    { attrs: { "aria-labelledby": "a b", "aria-describedby": "d" } },
    { attrs: { "aria-labelledby": "b c", "aria-describedby": undefined } },
  );
  assert.equal(merged.attrs["aria-labelledby"], "a b c");
  assert.equal(merged.attrs["aria-describedby"], undefined);
});

test("handlers chain in order and a later one is skipped after preventDefault", () => {
  const calls: string[] = [];
  const merged = mergeProps(
    {
      attrs: {},
      on: {
        click: (event) => {
          calls.push("first");
          event.preventDefault();
        },
      },
    },
    { attrs: {}, on: { click: () => calls.push("second") } },
  );
  const event = new window.Event("click", { cancelable: true });
  merged.on?.click?.(event as never);
  assert.deepEqual(calls, ["first"]);

  const calls2: string[] = [];
  const open = mergeProps(
    { attrs: {}, on: { click: () => calls2.push("a") } },
    { attrs: {}, on: { click: () => calls2.push("b") } },
  );
  open.on?.click?.(new window.Event("click", { cancelable: true }) as never);
  assert.deepEqual(calls2, ["a", "b"]);
});

test("every ref is called", () => {
  const seen: unknown[] = [];
  const merged = mergeProps(
    { attrs: {}, ref: (el) => seen.push(["a", el]) },
    undefined,
    { attrs: {}, ref: (el) => seen.push(["b", el]) },
  );
  merged.ref?.(null);
  assert.deepEqual(seen, [
    ["a", null],
    ["b", null],
  ]);
});

test("empty input yields only attrs", () => {
  assert.deepEqual(mergeProps(), { attrs: {} });
});
