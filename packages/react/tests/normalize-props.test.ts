import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeReactProps, toReactProps } from "../dist/normalize-props.js";

test("attributes map to React props: tabIndex, hidden, data and aria", () => {
  const [props] = toReactProps({
    attrs: {
      tabindex: "-1",
      hidden: "",
      role: "region",
      "aria-label": "x",
      "data-a": "",
      gone: undefined,
    },
  });
  assert.deepEqual(props, {
    tabIndex: -1,
    hidden: true,
    role: "region",
    "aria-label": "x",
    "data-a": "",
  });
});

test("custom properties go into a style object", () => {
  const [props] = toReactProps({ attrs: {}, style: { "--notice-index": "2" } });
  assert.deepEqual(props.style, { "--notice-index": "2" });
});

test("event names map, focus events become onFocus/onBlur, and the native event is passed", () => {
  const seen: unknown[] = [];
  const handler = (event: unknown) => void seen.push(event);
  const [props] = toReactProps({
    attrs: {},
    on: {
      click: handler,
      keydown: handler,
      pointerdown: handler,
      pointermove: handler,
      pointerup: handler,
      pointercancel: handler,
      pointerenter: handler,
      pointerleave: handler,
      focusin: handler,
      focusout: handler,
    } as never,
  });
  assert.deepEqual(Object.keys(props).sort(), [
    "onBlur",
    "onClick",
    "onFocus",
    "onKeyDown",
    "onPointerCancel",
    "onPointerDown",
    "onPointerEnter",
    "onPointerLeave",
    "onPointerMove",
    "onPointerUp",
  ]);
  const native = { type: "click" };
  (props.onClick as (e: unknown) => void)({ nativeEvent: native });
  assert.equal(seen[0], native);
});

test("a handler keeps one wrapper across calls, so React sees stable props", () => {
  const handler = () => {};
  const [a] = toReactProps({ attrs: {}, on: { click: handler } });
  const [b] = toReactProps({ attrs: {}, on: { click: handler } });
  assert.equal(a.onClick, b.onClick);
});

test("ref is returned separately", () => {
  const ref = () => {};
  const [props, returned] = toReactProps({ attrs: {}, ref });
  assert.equal(returned, ref);
  assert.equal("ref" in props, false);
});

test("consumer handlers run first and a prevented event skips Core's", () => {
  const order: string[] = [];
  const [merged] = mergeReactProps(
    { attrs: {}, on: { click: () => void order.push("core") } },
    {
      onClick: (e: { preventDefault(): void }) => {
        order.push("consumer");
        e.preventDefault();
      },
    },
  );
  const event = {
    defaultPrevented: false,
    nativeEvent: {},
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  (merged.onClick as (e: unknown) => void)(event);
  assert.deepEqual(order, ["consumer"]);

  const order2: string[] = [];
  const [open] = mergeReactProps(
    { attrs: {}, on: { click: () => void order2.push("core") } },
    { onClick: () => void order2.push("consumer") },
  );
  (open.onClick as (e: unknown) => void)({
    defaultPrevented: false,
    nativeEvent: {},
  });
  assert.deepEqual(order2, ["consumer", "core"]);
});

test("aria id lists join, style merges with the consumer winning, className passes through", () => {
  const [merged] = mergeReactProps(
    { attrs: { "aria-labelledby": "a b" }, style: { "--x": "1", "--y": "1" } },
    {
      "aria-labelledby": "b c",
      style: { "--y": "2", color: "red" },
      className: "k",
    },
  );
  assert.equal(merged["aria-labelledby"], "a b c");
  assert.deepEqual(merged.style, { "--x": "1", "--y": "2", color: "red" });
  assert.equal(merged.className, "k");
});

test("Core's ref is returned separately; composing is the caller's (memoized) job", () => {
  const coreRef = () => {};
  const [merged, ref] = mergeReactProps(
    { attrs: {}, ref: coreRef },
    { id: "x" },
  );
  assert.equal(ref, coreRef);
  assert.equal("ref" in merged, false);
});
