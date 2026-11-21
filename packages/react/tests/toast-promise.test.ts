import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { getDefaultToastStore, toast, ToastRegion } from "../dist/index.js";

afterEach(() => {
  cleanup();
  getDefaultToastStore().clear();
});

const sleep = (ms: number) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

test("toast.promise treats a React element as content, not as a patch", async () => {
  const store = getDefaultToastStore();
  const { container } = render(h(ToastRegion));
  let resolve!: (value: string) => void;
  let id = "";
  act(() => {
    const started = toast.promise(new Promise<string>((r) => (resolve = r)), {
      loading: h("i", null, "Saving…"),
      success: (value: string) => h("b", { id: "done" }, `Saved ${value}`),
    });
    id = started.id;
  });
  assert.equal(container.querySelector("i")?.textContent, "Saving…");
  assert.equal(store.get(id)?.intent, "loading");
  await act(async () => resolve("ok"));
  await sleep(10);
  assert.equal(store.get(id)?.intent, "success");
  assert.equal(container.querySelector("#done")?.textContent, "Saved ok");
  assert.equal(container.querySelector("i"), null);
});

test("a patch object still works alongside element content", async () => {
  const store = getDefaultToastStore();
  render(h(ToastRegion));
  let id = "";
  let resolve!: (value: number) => void;
  act(() => {
    id = toast.promise(new Promise<number>((r) => (resolve = r)), {
      loading: "…",
      success: { title: h("u", null, "patched"), duration: 123 },
    }).id;
  });
  await act(async () => resolve(1));
  await sleep(10);
  assert.equal(store.get(id)?.duration, 123);
});
