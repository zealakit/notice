import assert from "node:assert/strict";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mock, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const engine = fileURLToPath(new URL("../../../../ui-engine", import.meta.url));

/** Bundled copies keep the engine as an external peer, like a packed adapter. */
function linkEngine(root: string): void {
  const scope = join(root, "node_modules", "@zealakit");
  mkdirSync(scope, { recursive: true });
  symlinkSync(engine, join(scope, "ui-engine"), "dir");
}

function copyDist(root: string, name: string): string {
  const dir = join(root, name);
  cpSync(dist, dir, { recursive: true });
  writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  return pathToFileURL(join(dir, "index.js")).href;
}

/** Simulate an adapter tarball: an entry re-exporting its vendored Core copy. */
function copyVendoredAdapter(root: string, name: string): string {
  const dir = join(root, name);
  const vendor = join(dir, "vendor", "core");
  cpSync(dist, vendor, { recursive: true });
  writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  writeFileSync(
    join(dir, "index.js"),
    'export * from "./vendor/core/index.js";\n',
  );
  return pathToFileURL(join(dir, "index.js")).href;
}

function numericSuffix(id: string): number {
  const parts = id.split("-");
  return Number(parts[parts.length - 1]);
}

const announcerNodes = () =>
  [...document.querySelectorAll("[data-zealakit-announcer]")] as HTMLElement[];

test("two bundled copies of Core share one default store and unique ids", async () => {
  const root = mkdtempSync(join(tmpdir(), "notice-core-copies-"));
  linkEngine(root);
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

test("two vendored adapters share the store, the announcer, and the id counter", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const root = mkdtempSync(join(tmpdir(), "notice-vendored-"));
  linkEngine(root);
  try {
    const [reactCopy, vueCopy] = await Promise.all([
      import(copyVendoredAdapter(root, "react")),
      import(copyVendoredAdapter(root, "vue")),
    ]);

    // Each adapter bundles its own module instance...
    assert.notEqual(
      reactCopy.getDefaultToastStore,
      vueCopy.getDefaultToastStore,
    );
    // ...but they resolve to one page-global store.
    assert.equal(
      reactCopy.getDefaultToastStore(),
      vueCopy.getDefaultToastStore(),
    );

    const store = reactCopy.getDefaultToastStore();
    const before = store.getSnapshot().toasts.length;
    store.add({ title: "from React" });
    assert.equal(
      vueCopy.getDefaultToastStore().getSnapshot().toasts.length,
      before + 1,
    );

    const first = reactCopy.createId("notice-toast");
    const second = vueCopy.createId("notice-toast");
    assert.equal(numericSuffix(second), numericSuffix(first) + 1);

    reactCopy.announce("react", { politeness: "polite" });
    vueCopy.announce("vue", { politeness: "assertive" });
    mock.timers.tick(100);
    mock.timers.tick(1);
    assert.equal(announcerNodes().length, 2);
    const text = announcerNodes()
      .map((node) => node.textContent)
      .sort();
    assert.deepEqual(text, ["react", "vue"]);
  } finally {
    mock.timers.tick(100);
    mock.timers.tick(1);
    mock.timers.tick(7000);
    mock.timers.reset();
    rmSync(root, { recursive: true, force: true });
  }
});
