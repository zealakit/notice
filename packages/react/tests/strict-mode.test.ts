import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h, StrictMode } from "react";
import { createToastStore, ToastRegion } from "../dist/index.js";

afterEach(cleanup);

const sleep = (ms: number) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

test("Strict Mode keeps exactly one store connection and toasts still expire", async () => {
  const warnings: string[] = [];
  const original = console.warn;
  console.warn = (message: string) => void warnings.push(String(message));
  try {
    const store = createToastStore<never>({ duration: 80 });
    const { container } = render(
      h(StrictMode, null, h(ToastRegion, { store } as never)),
    );
    act(() => void store.add({ id: "a", title: "Bye" } as never));
    assert.equal(container.querySelectorAll("li").length, 1);
    await sleep(250);
    assert.equal(container.querySelectorAll("li").length, 0);
    assert.equal(
      warnings.filter((w) => w.includes("Two ToastRegions")).length,
      0,
    );
  } finally {
    console.warn = original;
  }
});

test("Strict Mode double-mount does not destroy the controller", () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const { container } = render(
    h(StrictMode, null, h(ToastRegion, { store } as never)),
  );
  act(() => void store.add({ title: "Still here" } as never));
  assert.equal(
    container.querySelector("li")?.textContent?.includes("Still here"),
    true,
  );
  const section = container.querySelector("section") as HTMLElement;
  assert.equal(section.getAttribute("role"), "region");
});

test("a real unmount does release the connection", async () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const { unmount } = render(h(ToastRegion, { store } as never));
  unmount();
  await sleep(5);
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id), undefined);
});
