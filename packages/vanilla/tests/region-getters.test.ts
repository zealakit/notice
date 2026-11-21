import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  applyProps,
  createToastRegion,
  createToastStore,
} from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(resetDom);

test("prop-getter mode: the consumer owns the DOM", () => {
  const store = createToastStore();
  const region = createToastRegion({
    store: store as never,
    position: "top-right",
    label: "Alerts",
  });
  const section = document.createElement("section");
  const list = document.createElement("ol");
  section.append(list);
  document.body.append(section);
  applyProps(section, region.getRegionProps());
  applyProps(list, region.getListProps());

  assert.equal(section.getAttribute("role"), "region");
  assert.equal(section.getAttribute("aria-label"), "Alerts (F8)");
  assert.equal(section.getAttribute("data-position"), "top-right");
  assert.equal(list.hasAttribute("data-notice-list"), true);
  region.destroy();
});

test("subscribe fires on a new toast and getToasts reflects it", () => {
  const store = createToastStore<string>();
  const region = createToastRegion({ store: store as never });
  const section = document.createElement("section");
  document.body.append(section);
  applyProps(section, region.getRegionProps());
  let emits = 0;
  region.subscribe(() => {
    emits += 1;
  });
  const id = store.add({ title: "Hello" });
  assert.ok(emits >= 1);
  assert.equal(region.getToasts()[0]?.id, id);
  assert.equal(region.getToasts()[0]?.title, "Hello");
  region.destroy();
});

test("toast parts can be applied to consumer elements", () => {
  const store = createToastStore<string>();
  const region = createToastRegion({ store: store as never });
  const section = document.createElement("section");
  document.body.append(section);
  applyProps(section, region.getRegionProps());
  const id = store.add({ title: "T" });
  const li = document.createElement("li");
  applyProps(li, region.getToastProps(id));
  assert.equal(li.id, `notice-toast-${id}`);
  assert.equal(li.getAttribute("data-notice-toast"), "");
  assert.equal(li.getAttribute("data-state"), "open");
  region.destroy();
});
