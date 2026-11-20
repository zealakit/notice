import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

function copyDist(root: string, name: string): string {
  const dir = join(root, name);
  cpSync(dist, dir, { recursive: true });
  writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  return pathToFileURL(join(dir, "index.js")).href;
}

test("two bundled copies of Core share one default store and unique ids", async () => {
  const root = mkdtempSync(join(tmpdir(), "notice-core-copies-"));
  try {
    const [a, b] = await Promise.all([
      import(copyDist(root, "a")),
      import(copyDist(root, "b")),
    ]);
    assert.notEqual(a.createToastStore, b.createToastStore);
    assert.equal(a.getDefaultToastStore(), b.getDefaultToastStore());

    const storeA = a.createToastStore();
    const storeB = b.createToastStore();
    const ids = new Set([
      storeA.add({}),
      storeB.add({}),
      storeA.add({}),
      storeB.add({}),
    ]);
    assert.equal(ids.size, 4);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
