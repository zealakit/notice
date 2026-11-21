import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  createToastStore,
  getDefaultToastStore,
  toast,
  useToasts,
} from "../dist/index.js";

afterEach(() => {
  cleanup();
  getDefaultToastStore().clear();
});

function Count({
  store,
}: {
  store?: ReturnType<typeof createToastStore<never>>;
}) {
  const snapshot = useToasts(store as never);
  return h("p", null, `${snapshot.toasts.length}/${snapshot.queued}`);
}

test("updates when toast() is called, with no provider", () => {
  const { container } = render(h(Count));
  assert.equal(container.textContent, "0/0");
  act(() => void toast("hello"));
  assert.equal(container.textContent, "1/0");
  act(() => getDefaultToastStore().clear());
  assert.equal(container.textContent, "0/0");
});

test("it can read an explicit store", () => {
  const store = createToastStore<never>({ limit: 1 });
  const { container } = render(h(Count, { store }));
  act(() => {
    store.add({});
    store.add({});
  });
  assert.equal(container.textContent, "1/1");
});

test("server rendering always sees the empty snapshot", () => {
  const store = createToastStore<never>();
  store.add({});
  assert.equal(renderToString(h(Count, { store })), "<p>0/0</p>");
});
