import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createToastApi, getDefaultToastStore } from "../dist/index.js";

const entry = pathToFileURL(
  join(fileURLToPath(new URL("../dist", import.meta.url)), "index.js"),
).href;

function runWithoutDom(body: string): string {
  const script = `
    if (typeof globalThis.window !== "undefined") throw new Error("DOM present");
    const core = await import(${JSON.stringify(entry)});
    ${body}
  `;
  return execFileSync(process.execPath, ["--input-type=module", "-e", script], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

test("the default store is a lazy singleton", () => {
  assert.equal(getDefaultToastStore(), getDefaultToastStore());
});

test("configure persists on the default store", () => {
  const store = getDefaultToastStore();
  store.configure({ limit: 5 });
  assert.equal(getDefaultToastStore().getOptions().limit, 5);
  store.configure({ limit: 3 });
  store.clear();
});

test("the default store accepts toasts in a browser-like environment", () => {
  const store = getDefaultToastStore<string>();
  const toast = createToastApi(store);
  const id = toast("hello");
  assert.equal(store.get(id)?.title, "hello");
  store.clear();
});

test("server rendering ignores default-store writes and warns once", () => {
  const output = runWithoutDom(`
    const warnings = [];
    console.warn = (message) => warnings.push(message);
    const toast = core.createToastApi(core.getDefaultToastStore());
    const id = toast("a");
    toast.success("b");
    const { result } = toast.promise(Promise.resolve(1), { loading: "…" });
    await result;
    const store = core.getDefaultToastStore();
    console.log(JSON.stringify({
      idIsString: typeof id === "string",
      toasts: store.getSnapshot().toasts.length,
      warnings: warnings.length,
    }));
  `);
  assert.deepEqual(JSON.parse(output), {
    idIsString: true,
    toasts: 0,
    warnings: 1,
  });
});

test("explicit stores work normally without a DOM", () => {
  const output = runWithoutDom(`
    const store = core.createToastStore();
    const toast = core.createToastApi(store);
    const id = toast.error("boom");
    console.log(JSON.stringify({ title: store.get(id).title, intent: store.get(id).intent }));
  `);
  assert.deepEqual(JSON.parse(output), { title: "boom", intent: "error" });
});
