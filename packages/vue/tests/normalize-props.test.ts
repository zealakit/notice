import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeVueProps, toVueProps } from "../dist/normalize-props.js";

test("attributes pass through; hidden becomes true; tabindex stays", () => {
  const [props] = toVueProps({
    attrs: {
      tabindex: "-1",
      hidden: "",
      role: "region",
      "data-a": "",
      gone: undefined,
    },
  });
  assert.deepEqual(props, {
    tabindex: "-1",
    hidden: true,
    role: "region",
    "data-a": "",
  });
});

test("custom properties go into a style object", () => {
  const [props] = toVueProps({ attrs: {}, style: { "--notice-index": "1" } });
  assert.deepEqual(props.style, { "--notice-index": "1" });
});

test("event names map to Vue's onXxx form, focus events keep their names", () => {
  const handler = () => {};
  const [props] = toVueProps({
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
    "onClick",
    "onFocusin",
    "onFocusout",
    "onKeydown",
    "onPointercancel",
    "onPointerdown",
    "onPointerenter",
    "onPointerleave",
    "onPointermove",
    "onPointerup",
  ]);
  assert.equal(props.onClick, handler);
});

test("the ref is returned separately", () => {
  const ref = () => {};
  const [props, returned] = toVueProps({ attrs: {}, ref });
  assert.equal(returned, ref);
  assert.equal("ref" in props, false);
});

test("consumer handlers run first, array handlers too, and preventDefault skips Core's", () => {
  const order: string[] = [];
  const [merged] = mergeVueProps(
    { attrs: {}, on: { click: () => void order.push("core") } },
    {
      onClick: [
        () => void order.push("a"),
        (e: Event) => {
          order.push("b");
          e.preventDefault();
        },
      ],
    },
  );
  (merged.onClick as (e: Event) => void)(
    new window.Event("click", { cancelable: true }) as never,
  );
  assert.deepEqual(order, ["a", "b"]);

  const open: string[] = [];
  const [other] = mergeVueProps(
    { attrs: {}, on: { click: () => void open.push("core") } },
    { onClick: () => void open.push("consumer") },
  );
  (other.onClick as (e: Event) => void)(
    new window.Event("click", { cancelable: true }) as never,
  );
  assert.deepEqual(open, ["consumer", "core"]);
});

test("class and style merge, aria id lists join, other attrs override", () => {
  const [merged] = mergeVueProps(
    {
      attrs: { "aria-labelledby": "a b", role: "x" },
      style: { "--x": "1", "--y": "1" },
    },
    {
      class: ["k", { on: true }],
      style: "color: red",
      "aria-labelledby": "b c",
      role: "y",
    },
  );
  assert.equal(merged.class, "k on");
  assert.deepEqual(merged.style, { "--x": "1", "--y": "1", color: "red" });
  assert.equal(merged["aria-labelledby"], "a b c");
  assert.equal(merged.role, "y");
});
