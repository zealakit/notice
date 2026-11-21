import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { applyProps } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(resetDom);

function el(html = "") {
  const element = document.createElement("div");
  element.innerHTML = html;
  document.body.append(element);
  return element;
}

test("sets attributes and removes the ones that are undefined", () => {
  const element = el();
  element.setAttribute("data-gone", "1");
  applyProps(element, {
    attrs: { role: "region", "data-gone": undefined, "data-on": "" },
  });
  assert.equal(element.getAttribute("role"), "region");
  assert.equal(element.getAttribute("data-on"), "");
  assert.equal(element.hasAttribute("data-gone"), false);
});

test("applies CSS custom properties", () => {
  const element = el();
  applyProps(element, {
    attrs: {},
    style: { "--notice-index": "2", "--notice-offset": "8px" },
  });
  assert.equal(element.style.getPropertyValue("--notice-index"), "2");
  assert.equal(element.style.getPropertyValue("--notice-offset"), "8px");
});

test("adds listeners and calls ref once with the element", () => {
  const element = el();
  const seen: unknown[] = [];
  let clicks = 0;
  const props = {
    attrs: {},
    on: {
      click: () => {
        clicks += 1;
      },
    },
    ref: (node: HTMLElement | null) => void seen.push(node),
  };
  applyProps(element, props);
  applyProps(element, props);
  element.click();
  assert.equal(clicks, 1);
  assert.deepEqual(seen, [element]);
});

test("re-applying diffs: gone attrs and styles are removed, same handlers stay", () => {
  const element = el();
  const handler = () => {};
  let adds = 0;
  const original = element.addEventListener.bind(element);
  element.addEventListener = ((...args: Parameters<typeof original>) => {
    adds += 1;
    original(...args);
  }) as typeof element.addEventListener;

  applyProps(element, {
    attrs: { "data-a": "1", "data-b": "2" },
    style: { "--x": "1" },
    on: { click: handler },
  });
  applyProps(element, { attrs: { "data-a": "1" }, on: { click: handler } });
  assert.equal(element.hasAttribute("data-b"), false);
  assert.equal(element.style.getPropertyValue("--x"), "");
  assert.equal(adds, 1);

  applyProps(element, { attrs: {}, on: { click: () => {} } });
  assert.equal(adds, 2);
  applyProps(element, { attrs: {} });
  let fired = 0;
  element.addEventListener("click", () => {
    fired += 1;
  });
  element.click();
  assert.equal(fired, 1);
});

test("a changed ref is swapped: old gets null, new gets the element", () => {
  const element = el();
  const log: string[] = [];
  applyProps(element, {
    attrs: {},
    ref: (n) => void log.push(`a:${n ? "el" : "null"}`),
  });
  applyProps(element, {
    attrs: {},
    ref: (n) => void log.push(`b:${n ? "el" : "null"}`),
  });
  assert.deepEqual(log, ["a:el", "a:null", "b:el"]);
});

test("cleanup restores what was there, removes listeners, and calls ref(null)", () => {
  const element = el();
  element.setAttribute("role", "note");
  element.style.setProperty("--keep", "yes");
  const seen: unknown[] = [];
  let clicks = 0;
  const cleanup = applyProps(element, {
    attrs: { role: "region", "data-new": "" },
    style: { "--keep": "no", "--added": "1" },
    on: {
      click: () => {
        clicks += 1;
      },
    },
    ref: (n) => void seen.push(n),
  });
  cleanup();
  assert.equal(element.getAttribute("role"), "note");
  assert.equal(element.hasAttribute("data-new"), false);
  assert.equal(element.style.getPropertyValue("--keep"), "yes");
  assert.equal(element.style.getPropertyValue("--added"), "");
  element.click();
  assert.equal(clicks, 0);
  assert.deepEqual(seen, [element, null]);
  cleanup(); // idempotent
  assert.deepEqual(seen, [element, null]);
});

test("an attribute removed by a later application is restored to the consumer's value", () => {
  const element = el();
  element.setAttribute("tabindex", "5");
  applyProps(element, { attrs: { tabindex: "-1" } });
  assert.equal(element.getAttribute("tabindex"), "-1");
  applyProps(element, { attrs: {} });
  assert.equal(element.getAttribute("tabindex"), "5");
});
