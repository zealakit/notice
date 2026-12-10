import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { getGlobalState } from "../dist/index.js";

/**
 * X5: notice keeps exactly two page-global keys, and both are validated.
 */

test("the same name returns the same object and creates once", () => {
  let creations = 0;
  const first = getGlobalState("default-toast-store", () => {
    creations += 1;
    return { id: "first" };
  });
  const second = getGlobalState("default-toast-store", () => {
    throw new Error("create must not run when state exists");
  });

  assert.equal(second, first);
  assert.equal(creations, 1);

  delete (globalThis as unknown as Record<symbol, unknown>)[
    Symbol.for("@zealakit/notice-core/v1/default-toast-store")
  ];
});

test("the two keys are isolated", () => {
  const a = getGlobalState("default-toast-store", () => ({ value: "a" }));
  const b = getGlobalState("announcer", () => ({ value: "b" }));

  assert.notEqual(a, b);
  assert.equal(a.value, "a");
  assert.equal(b.value, "b");

  for (const name of ["default-toast-store", "announcer"]) {
    delete (globalThis as unknown as Record<symbol, unknown>)[
      Symbol.for(`@zealakit/notice-core/v1/${name}`)
    ];
  }
});

test("state is stored under a versioned Symbol.for key", () => {
  getGlobalState("announcer", () => ({ stored: true }));
  const key = Symbol.for("@zealakit/notice-core/v1/announcer");
  const store = globalThis as unknown as Record<symbol, unknown>;

  assert.deepEqual(store[key], { stored: true });
  delete store[key];
});

test("[NS5] a malformed value is replaced with one dev warning", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const warnings: string[] = [];
  const original = console.warn;
  console.warn = (message: string) => warnings.push(String(message));
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/default-toast-store");

  try {
    store[key] = "not a toast store";
    const value = getGlobalState(
      "default-toast-store",
      () => ({ ok: true }),
      (candidate) =>
        typeof candidate === "object" &&
        candidate !== null &&
        "ok" in candidate,
    );
    assert.deepEqual(
      value,
      { ok: true },
      "the bad shape is replaced, not trusted",
    );
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? "", /malformed page-global state/);
  } finally {
    console.warn = original;
    delete store[key];
    mock.timers.reset();
  }
});

test("works with no window or document globals", () => {
  const globals = globalThis as unknown as {
    window?: unknown;
    document?: unknown;
  };
  const savedWindow = globals.window;
  const savedDocument = globals.document;
  delete globals.window;
  delete globals.document;

  try {
    const value = getGlobalState("announcer", () => ({ value: 42 }));
    assert.deepEqual(value, { value: 42 });
  } finally {
    globals.window = savedWindow;
    globals.document = savedDocument;
    delete (globalThis as unknown as Record<symbol, unknown>)[
      Symbol.for("@zealakit/notice-core/v1/announcer")
    ];
  }
});

test("null in globalThis is replaced without throwing TypeError", () => {
  const warnings: string[] = [];
  const original = console.warn;
  console.warn = (message: string) => warnings.push(String(message));
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/announcer");

  try {
    store[key] = null;
    const withoutValidator = getGlobalState("announcer", () => ({ ok: 1 }));
    assert.deepEqual(withoutValidator, { ok: 1 });

    store[key] = null;
    const withValidator = getGlobalState(
      "announcer",
      () => ({ ok: 2 }),
      (candidate) => "ok" in candidate,
    );
    assert.deepEqual(withValidator, { ok: 2 });
  } finally {
    console.warn = original;
    delete store[key];
  }
});
