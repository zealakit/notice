import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getDefaultToastStore, toast } from "../dist/index.js";

afterEach(() => getDefaultToastStore().clear());

test("toast writes to the page-wide default store", () => {
  const id = toast("Saved");
  assert.equal(getDefaultToastStore().get(id)?.title, "Saved");
  assert.equal(toast.store, getDefaultToastStore());
});

test("intent shortcuts and promise work on the default store", async () => {
  const id = toast.success("Done");
  assert.equal(getDefaultToastStore().get(id)?.intent, "success");
  const { result, id: pid } = toast.promise(Promise.resolve(1), {
    loading: "Working",
    success: "Ok",
  });
  assert.equal(getDefaultToastStore().get(pid)?.intent, "loading");
  await result;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(getDefaultToastStore().get(pid)?.intent, "success");
});

test("it accepts DOM nodes as content", () => {
  const node = document.createElement("b");
  const id = toast(node);
  assert.equal(getDefaultToastStore().get(id)?.title, node);
});
