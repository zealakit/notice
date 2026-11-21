import assert from "node:assert/strict";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h, createRef } from "react";
import { Slot } from "../dist/slot.js";

afterEach(cleanup);

test("asChild: merges props onto the child and composes refs", () => {
  const slotRef = createRef<HTMLElement>();
  const childRef = createRef<HTMLButtonElement>();
  const { container } = render(
    h(
      Slot,
      {
        "data-slot": "",
        className: "slot",
        style: { color: "red" },
        ref: slotRef,
      } as never,
      h(
        "button",
        {
          type: "button",
          className: "child",
          style: { margin: 0 },
          ref: childRef,
        },
        "go",
      ),
    ),
  );
  const button = container.querySelector("button") as HTMLButtonElement;
  assert.equal(button.getAttribute("data-slot"), "");
  assert.equal(button.className, "slot child");
  assert.equal(button.style.color, "red");
  assert.equal(button.style.margin, "0px");
  assert.equal(slotRef.current, button);
  assert.equal(childRef.current, button);
});

test("the child's handler runs first and preventDefault skips the slot's", () => {
  const order: string[] = [];
  const { container } = render(
    h(
      Slot,
      { onClick: () => void order.push("slot") } as never,
      h(
        "button",
        {
          type: "button",
          onClick: (e: { preventDefault(): void }) => {
            order.push("child");
            e.preventDefault();
          },
        },
        "x",
      ),
    ),
  );
  fireEvent.click(container.querySelector("button") as HTMLElement);
  assert.deepEqual(order, ["child"]);

  const open: string[] = [];
  const second = render(
    h(
      Slot,
      { onClick: () => void open.push("slot") } as never,
      h(
        "button",
        { type: "button", onClick: () => void open.push("child") },
        "x",
      ),
    ),
  );
  fireEvent.click(second.container.querySelector("button") as HTMLElement);
  assert.deepEqual(open, ["child", "slot"]);
});

test("a non-element child renders nothing", () => {
  const { container } = render(h(Slot, {} as never, "text"));
  assert.equal(container.innerHTML, "");
});
