import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createAlert } from "../dist/index.js";
import type { DismissibleChangeReason } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

const frame = () => new Promise((resolve) => setTimeout(resolve, 60));

function dom() {
  const root = document.createElement("div");
  const title = document.createElement("strong");
  const description = document.createElement("p");
  const close = document.createElement("button");
  const progress = document.createElement("div");
  root.append(title, description, close, progress);
  document.body.append(root);
  return { root, title, description, close, progress };
}

test("without elements it is a prop-getter instance", () => {
  const alert = createAlert({ intent: "error" });
  assert.equal(alert.getRootProps().attrs.role, "alert");
  assert.equal(alert.isOpen(), true);
  alert.destroy();
});

test("bind mode applies props and role follows the intent", () => {
  const elements = dom();
  createAlert({ elements, intent: "info" }).destroy();
  const warn = createAlert({ elements, intent: "warning" });
  assert.equal(elements.root.getAttribute("role"), "alert");
  assert.equal(elements.root.hasAttribute("data-notice-alert"), true);
  assert.equal(elements.root.getAttribute("data-state"), "open");
  assert.equal(
    elements.root.getAttribute("aria-labelledby"),
    elements.title.id,
  );
  assert.equal(
    elements.root.getAttribute("aria-describedby"),
    elements.description.id,
  );
  assert.equal(elements.close.getAttribute("aria-label"), "Dismiss");
  assert.equal(elements.root.hasAttribute("data-dismissible"), true);
  warn.destroy();

  const status = createAlert({ elements: dom(), intent: "success" });
  assert.equal(status.getRootProps().attrs.role, "status");
  status.destroy();
});

test("closeLabel names the Close button", () => {
  const elements = dom();
  const alert = createAlert({ elements, closeLabel: "Hide this" });
  assert.equal(elements.close.getAttribute("aria-label"), "Hide this");
  alert.destroy();
});

test("Close → closed → hidden after the exit; reopen shows it again", async () => {
  const elements = dom();
  const changes: [boolean, DismissibleChangeReason][] = [];
  const alert = createAlert({
    elements,
    onOpenChange: (o, r) => void changes.push([o, r]),
  });
  elements.close.click();
  assert.deepEqual(changes, [[false, "close"]]);
  assert.equal(alert.isOpen(), false);
  assert.equal(elements.root.getAttribute("data-state"), "closed");
  assert.equal(elements.root.hasAttribute("hidden"), false); // still exiting
  await frame();
  assert.equal(elements.root.hasAttribute("hidden"), true);
  alert.open();
  assert.equal(elements.root.hasAttribute("hidden"), false);
  assert.equal(elements.root.getAttribute("data-state"), "open");
  alert.destroy();
});

test("defaultOpen: false starts hidden", () => {
  const elements = dom();
  const alert = createAlert({ elements, defaultOpen: false });
  assert.equal(elements.root.hasAttribute("hidden"), true);
  alert.destroy();
});

test("controlled open follows setOptions", async () => {
  const elements = dom();
  const alert = createAlert({ elements, open: true });
  elements.close.click();
  assert.equal(alert.isOpen(), true);
  alert.setOptions({ open: false });
  assert.equal(alert.isOpen(), false);
  await frame();
  assert.equal(elements.root.hasAttribute("hidden"), true);
  alert.destroy();
});

test("a timed alert closes with reason timeout and Progress reflects the timer", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const elements = dom();
  const changes: DismissibleChangeReason[] = [];
  const alert = createAlert({
    elements,
    duration: 1000,
    onOpenChange: (_o, r) => void changes.push(r),
  });
  assert.equal(elements.progress.getAttribute("data-timer"), "running");
  assert.equal(
    elements.progress.style.getPropertyValue("--notice-duration"),
    "1000ms",
  );
  mock.timers.tick(1000);
  assert.deepEqual(changes, ["timeout"]);
  assert.equal(elements.progress.getAttribute("data-timer"), "none");
  alert.destroy();
});

test("destroy restores every element to its pre-bind attributes", () => {
  const elements = dom();
  elements.root.setAttribute("class", "card");
  elements.root.setAttribute("role", "note");
  const alert = createAlert({ elements, intent: "error", duration: undefined });
  assert.equal(elements.root.getAttribute("role"), "alert");
  alert.destroy();
  assert.equal(elements.root.getAttribute("role"), "note");
  assert.equal(elements.root.getAttribute("class"), "card");
  assert.deepEqual(elements.root.getAttributeNames().sort(), ["class", "role"]);
  assert.equal(elements.title.getAttributeNames().length, 0);
  assert.equal(elements.close.getAttributeNames().length, 0);
  alert.destroy(); // idempotent
});

test("binding an element keeps its own id; an explicit id option wins", () => {
  const elements = dom();
  elements.root.id = "mine";
  const kept = createAlert({ elements });
  assert.equal(elements.root.id, "mine");
  assert.equal(elements.title.id, "mine-title");
  kept.destroy();

  const other = dom();
  other.root.id = "mine";
  const overridden = createAlert({ elements: other, id: "explicit" });
  assert.equal(other.root.id, "explicit");
  overridden.destroy();
});
