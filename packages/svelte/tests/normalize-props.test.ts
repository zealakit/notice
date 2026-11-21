import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeSvelteProps, toSvelteProps } from "../dist/normalize-props.js";

test("attributes pass through; hidden becomes true; tabindex stays", () => {
  const [props] = toSvelteProps({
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

test("custom properties become a style string", () => {
  const [props] = toSvelteProps({
    attrs: {},
    style: { "--notice-index": "1", "--notice-offset": "8px" },
  });
  assert.equal(props.style, "--notice-index: 1; --notice-offset: 8px");
  const [none] = toSvelteProps({ attrs: {}, style: {} });
  assert.equal("style" in none, false);
});

test("event names map to Svelte's lowercase onxxx attributes", () => {
  const handler = () => {};
  const [props] = toSvelteProps({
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
    "onclick",
    "onfocusin",
    "onfocusout",
    "onkeydown",
    "onpointercancel",
    "onpointerdown",
    "onpointerenter",
    "onpointerleave",
    "onpointermove",
    "onpointerup",
  ]);
  assert.equal(props.onclick, handler);
});

test("the ref is returned separately", () => {
  const ref = () => {};
  const [props, returned] = toSvelteProps({ attrs: {}, ref });
  assert.equal(returned, ref);
  assert.equal("ref" in props, false);
});

test("consumer handlers run first and preventDefault skips Core's", () => {
  const order: string[] = [];
  const [merged] = mergeSvelteProps(
    { attrs: {}, on: { click: () => void order.push("core") } },
    {
      onclick: (e: Event) => {
        order.push("consumer");
        e.preventDefault();
      },
    },
  );
  (merged.onclick as (e: Event) => void)(
    new window.Event("click", { cancelable: true }) as never,
  );
  assert.deepEqual(order, ["consumer"]);

  const open: string[] = [];
  const [other] = mergeSvelteProps(
    { attrs: {}, on: { click: () => void open.push("core") } },
    { onclick: () => void open.push("consumer") },
  );
  (other.onclick as (e: Event) => void)(
    new window.Event("click", { cancelable: true }) as never,
  );
  assert.deepEqual(open, ["consumer", "core"]);
});

test("style strings concatenate (consumer last), aria id lists join, other attrs override", () => {
  const [merged] = mergeSvelteProps(
    { attrs: { "aria-labelledby": "a b", role: "x" }, style: { "--x": "1" } },
    { style: "color: red", "aria-labelledby": "b c", role: "y", class: "k" },
  );
  assert.equal(merged.style, "--x: 1; color: red");
  assert.equal(merged["aria-labelledby"], "a b c");
  assert.equal(merged.role, "y");
  assert.equal(merged.class, "k");
});
