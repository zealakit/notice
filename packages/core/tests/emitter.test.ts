import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createEmitter } from "../dist/utils/emitter.js";

test("subscribe returns an idempotent unsubscribe", () => {
  const emitter = createEmitter();
  let calls = 0;
  const unsubscribe = emitter.subscribe(() => {
    calls += 1;
  });

  emitter.emit();
  assert.equal(calls, 1);

  unsubscribe();
  unsubscribe();
  emitter.emit();
  assert.equal(calls, 1);
});

test("unsubscribing during an emit applies to the next emit", () => {
  const emitter = createEmitter();
  const calls: string[] = [];
  let unsubscribeSecond: () => void = () => {};

  emitter.subscribe(() => {
    calls.push("first");
    unsubscribeSecond();
  });
  unsubscribeSecond = emitter.subscribe(() => {
    calls.push("second");
  });

  emitter.emit();
  assert.deepEqual(calls, ["first", "second"]);

  calls.length = 0;
  emitter.emit();
  assert.deepEqual(calls, ["first"]);
});

test("a throwing listener does not stop later listeners", () => {
  const entry = pathToFileURL(
    join(
      fileURLToPath(new URL("../dist", import.meta.url)),
      "utils",
      "emitter.js",
    ),
  ).href;
  const script = `
    import { createEmitter } from ${JSON.stringify(entry)};
    let second = 0;
    const emitter = createEmitter();
    emitter.subscribe(() => {
      throw new Error("boom");
    });
    emitter.subscribe(() => {
      second += 1;
    });
    process.on("uncaughtException", (error) => {
      console.log(JSON.stringify({ second, message: error.message }));
    });
    emitter.emit();
  `;

  const output = execFileSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    { encoding: "utf8" },
  );

  assert.deepEqual(JSON.parse(output.trim()), { second: 1, message: "boom" });
});
