import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createLayer } from "@zealakit/ui-engine";
import { createRegion, getOwningRegion } from "@zealakit/ui-engine/internal";
import { dispatchKey, resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

/**
 * Plan 05-2: the toast region on the engine's F6 coordinator, the shared
 * per-document hotkey listener, and the jump-key ownership rule (X17).
 */

afterEach(resetDom);

test("[§14.3] the toast region is registered with the engine", () => {
  const { controller, region } = setup();
  assert.notEqual(
    getOwningRegion(region),
    null,
    "a node inside the toast region belongs to a registered region",
  );
  controller.destroy();
  assert.equal(getOwningRegion(region), null, "destroy releases it");
});

test("[NP2] three toast regions share one document keydown listener", () => {
  const setups = [setup(), setup(), setup()];
  const added: string[] = [];
  const original = document.addEventListener.bind(document);
  document.addEventListener = ((type: string, ...rest: unknown[]) => {
    if (type === "keydown") {
      added.push(type);
    }
    return (original as unknown as (...args: unknown[]) => void)(type, ...rest);
  }) as typeof document.addEventListener;

  try {
    // A fourth region is the one that would add a listener if the registry
    // were per controller.
    const extra = setup();
    assert.deepEqual(added, [], "no new document keydown listener per region");
    extra.controller.destroy();
  } finally {
    document.addEventListener = original as typeof document.addEventListener;
    for (const item of setups) {
      item.controller.destroy();
    }
  }
});

test("[NT-REG-6] F8 works from inside another registered region (X17 jump key)", () => {
  const { controller, list } = setup();
  // A fake grid region that owns the keyboard where the user currently is.
  const grid = document.createElement("div");
  grid.tabIndex = 0;
  const cell = document.createElement("button");
  grid.append(cell);
  document.body.append(grid);
  const gridRegion = createRegion({ element: grid, label: "grid" });

  try {
    cell.focus();
    assert.notEqual(
      getOwningRegion(cell),
      null,
      "the grid region owns this target",
    );

    dispatchKey(cell, { key: "F8", code: "F8" });
    assert.equal(
      document.activeElement,
      list,
      "the jump key is not gated by the owning region",
    );
  } finally {
    gridRegion.release();
    controller.destroy();
  }
});

test("[§14.5] a modal limits F6 to the modal's regions", () => {
  const { controller, region } = setup();
  const modalRoot = document.createElement("div");
  const modalRegion = document.createElement("div");
  modalRegion.tabIndex = 0;
  modalRoot.append(modalRegion);
  document.body.append(modalRoot);
  const layer = createLayer({
    element: modalRoot,
    modal: true,
    onDismiss: () => {},
  });
  const modalHandle = createRegion({ element: modalRegion, label: "modal" });

  try {
    // F6 must not reach the toast region while the modal is open.
    modalRegion.focus();
    dispatchKey(modalRegion, { key: "F6", code: "F6" });
    assert.notEqual(
      document.activeElement,
      region,
      "F6 stayed inside the modal",
    );
  } finally {
    modalHandle.release();
    layer.release();
    controller.destroy();
  }
});

test("[E21] a region element removed without destroy is pruned, with one warning", () => {
  const { controller, region } = setup();
  const outside = document.createElement("button");
  document.body.append(outside);
  assert.notEqual(getOwningRegion(region), null);

  const warnings: string[] = [];
  const { warn } = console;
  console.warn = (...args: unknown[]) =>
    void warnings.push(args.map(String).join(" "));
  try {
    region.remove();
    outside.focus();
    dispatchKey(outside, { key: "F6", code: "F6" });
    dispatchKey(outside, { key: "F6", code: "F6" });
  } finally {
    console.warn = warn;
  }

  assert.equal(
    getOwningRegion(region),
    null,
    "the detached region owns nothing",
  );
  assert.equal(
    document.activeElement,
    outside,
    "F6 has no region left to move to",
  );
  assert.equal(warnings.filter((message) => /region/i.test(message)).length, 1);
  controller.destroy();
});
