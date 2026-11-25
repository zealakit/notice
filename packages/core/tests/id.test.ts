import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createId } from "../dist/index.js";

function numericSuffix(id: string): number {
  const parts = id.split("-");
  return Number(parts[parts.length - 1]);
}

test("createId keeps the prefix and increases monotonically", () => {
  const first = createId("notice-toast");
  const second = createId("notice-toast");

  assert.match(first, /^zealakit-notice-toast-\d+$/);
  assert.match(second, /^zealakit-notice-toast-\d+$/);
  assert.equal(numericSuffix(second), numericSuffix(first) + 1);
});

test("two bundled copies share one id counter", async () => {
  const source = fileURLToPath(new URL("../dist", import.meta.url));
  const engine = fileURLToPath(
    new URL("../../../../ui-engine", import.meta.url),
  );
  const temp = mkdtempSync(join(tmpdir(), "notice-id-"));
  const copyA = join(temp, "a");
  const copyB = join(temp, "b");

  try {
    const scope = join(temp, "node_modules", "@zealakit");
    mkdirSync(scope, { recursive: true });
    symlinkSync(engine, join(scope, "ui-engine"), "dir");
    cpSync(source, copyA, { recursive: true });
    cpSync(source, copyB, { recursive: true });

    const moduleA = await import(pathToFileURL(join(copyA, "index.js")).href);
    const moduleB = await import(pathToFileURL(join(copyB, "index.js")).href);

    const fromA = moduleA.createId("notice-toast");
    const fromB = moduleB.createId("notice-toast");

    assert.equal(numericSuffix(fromB), numericSuffix(fromA) + 1);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
