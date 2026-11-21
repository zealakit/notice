import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  createToastStore,
  getDefaultToastStore,
  toast,
} from "../dist/index.js";
import Count from "./fixtures/count.svelte";
import { cleanup, mountComponent, settle } from "./support/mount.ts";

afterEach(() => {
  cleanup();
  getDefaultToastStore().clear();
});

test("current updates when toast() is called, with no provider", async () => {
  const { target } = mountComponent(Count);
  assert.equal(target.textContent?.trim(), "0/0");
  toast("hello");
  await settle();
  assert.equal(target.textContent?.trim(), "1/0");
  getDefaultToastStore().clear();
  await settle();
  assert.equal(target.textContent?.trim(), "0/0");
});

test("it can read an explicit store", async () => {
  const store = createToastStore<never>({ limit: 1 });
  const { target } = mountComponent(Count, { store });
  store.add({});
  store.add({});
  await settle();
  assert.equal(target.textContent?.trim(), "1/1");
});

test("it stops listening when the component unmounts", async () => {
  const store = createToastStore<never>();
  mountComponent(Count, { store });
  cleanup();
  store.add({});
  await settle();
  assert.equal(store.getSnapshot().toasts.length, 1);
});
