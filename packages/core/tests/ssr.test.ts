import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

test("importing the built barrel without a DOM does not throw", () => {
  const entry = pathToFileURL(
    join(fileURLToPath(new URL("../dist", import.meta.url)), "index.js"),
  ).href;
  const script = `
    const globals = globalThis;
    if (typeof globals.window !== "undefined" || typeof globals.document !== "undefined") {
      throw new Error("the SSR check must run without DOM globals");
    }
    const module = await import(${JSON.stringify(entry)});
    if (module.isBrowser() !== false) {
      throw new Error("isBrowser() must be false without a DOM");
    }
    if (typeof module.createId("notice-toast") !== "string") {
      throw new Error("createId() must work without a DOM");
    }
    console.log("ok");
  `;

  const output = execFileSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    { encoding: "utf8" },
  );

  assert.equal(output.trim(), "ok");
});
