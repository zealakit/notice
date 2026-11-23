import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

// Wait for the controller's scheduled frame instead of a fixed delay: under a
// loaded test runner the rAF can fire later than any hard-coded timeout.
const frame = () =>
  new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      setTimeout(resolve, 0);
    });
  });

function harness(options = {}) {
  const spoken: [string, string][] = [];
  const h = setup(options, { announce: (m, p) => void spoken.push([m, p]) });
  return { ...h, spoken };
}

function part(
  h: ReturnType<typeof harness>,
  id: string,
  kind: "title" | "description",
  text: string,
) {
  const el = document.createElement("div");
  el.textContent = text;
  h.controller.registerPart(id, kind, el);
}

test("announces when a toast first becomes visible, composed from its parts", async () => {
  const h = harness();
  h.store.add({
    id: "a",
    title: "ignored",
    action: { label: "Undo", altText: "Undo with the Undo button" },
  });
  part(h, "a", "title", "Saved");
  part(h, "a", "description", "Your changes are live");
  h.toastEl("a");
  await frame();
  assert.deepEqual(h.spoken, [
    ["Saved. Your changes are live. Undo with the Undo button", "polite"],
  ]);
  h.controller.destroy();
});

test("the registered altText overrides the record's", async () => {
  const h = harness();
  h.store.add({ id: "a", action: { label: "x", altText: "from record" } });
  part(h, "a", "title", "T");
  h.controller.setActionAltText("a", "from part");
  h.toastEl("a");
  await frame();
  assert.equal(h.spoken[0]?.[0], "T. from part");
  h.controller.destroy();
});

test("falls back to string title and description when no parts are registered", async () => {
  const h = harness();
  h.store.add({ id: "a", title: "Hello", description: "World" });
  h.toastEl("a");
  await frame();
  assert.equal(h.spoken[0]?.[0], "Hello. World");
  h.controller.destroy();
});

test("passes the politeness through", async () => {
  const h = harness();
  h.store.add({ id: "a", title: "Boom", intent: "error" });
  h.toastEl("a");
  await frame();
  assert.deepEqual(h.spoken, [["Boom", "assertive"]]);
  h.controller.destroy();
});

test("an empty text is skipped", async () => {
  const h = harness();
  h.store.add({ id: "a" });
  h.toastEl("a");
  await frame();
  assert.deepEqual(h.spoken, []);
  h.controller.destroy();
});

test("announces again when the revision changes, but not for other updates", async () => {
  const h = harness();
  h.store.add({ id: "a", title: "Saving", intent: "loading" });
  h.toastEl("a");
  await frame();
  assert.equal(h.spoken.length, 1);

  h.store.update("a", { duration: 5000 });
  await frame();
  assert.equal(h.spoken.length, 1);

  h.store.update("a", { title: "Saved", intent: "success" });
  await frame();
  assert.deepEqual(
    h.spoken.map(([m]) => m),
    ["Saving", "Saved"],
  );
  h.controller.destroy();
});

test("a toast is announced once even if the store emits repeatedly", async () => {
  const h = harness();
  h.store.add({ id: "a", title: "Once" });
  h.toastEl("a");
  h.store.add({ id: "b" });
  h.store.pause("manual");
  h.store.resume("manual");
  await frame();
  assert.equal(h.spoken.filter(([m]) => m === "Once").length, 1);
  h.controller.destroy();
});

test("nothing is announced without an announce dependency or a registered root", async () => {
  const bare = setup();
  bare.store.add({ id: "a", title: "x" });
  bare.toastEl("a");
  const h = harness();
  h.store.add({ id: "b", title: "unrendered" });
  await frame();
  assert.deepEqual(h.spoken, []);
  bare.controller.destroy();
  h.controller.destroy();
});

test("queued toasts are announced only once they open", async () => {
  const h = harness();
  h.controller.destroy();
  const limited = setup({}, { announce: (m, p) => void h.spoken.push([m, p]) });
  limited.store.configure({ limit: 1 });
  limited.store.add({ id: "a", title: "First" });
  limited.store.add({ id: "b", title: "Second" });
  limited.toastEl("a");
  limited.toastEl("b");
  await frame();
  assert.deepEqual(
    h.spoken.map(([m]) => m),
    ["First"],
  );
  limited.store.dismiss("a");
  await frame();
  assert.deepEqual(
    h.spoken.map(([m]) => m),
    ["First", "Second"],
  );
  limited.controller.destroy();
});

test("registering the same element again is a no-op (frameworks may re-call refs)", async () => {
  const h = harness();
  h.store.add({ id: "a", title: "Once" });
  const el = h.toastEl("a");
  const title = document.createElement("div");
  title.textContent = "Once";
  h.controller.registerPart("a", "title", title);
  let emits = 0;
  h.controller.subscribe(() => {
    emits += 1;
  });
  h.controller.registerPart("a", "title", title);
  h.controller.registerToast("a", el);
  await frame();
  assert.equal(emits, 0);
  assert.equal(h.spoken.length, 1);
  h.controller.destroy();
});
