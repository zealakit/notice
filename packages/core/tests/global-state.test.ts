import assert from "node:assert/strict";
import { mock, test } from "node:test";
import {
  getDefaultToastStore,
  getGlobalState,
  toReactProps,
} from "../dist/index.js";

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

test("getGlobalState warns once on version mismatch and tolerates null STATE_META_KEY", () => {
  const warnings: string[] = [];
  const original = console.warn;
  console.warn = (message: string) => warnings.push(String(message));
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/announcer");
  const metaKey = Symbol.for("@zealakit/notice/state-meta");

  try {
    const foreign: Record<symbol, unknown> = {};
    foreign[metaKey] = { protocol: 1, version: "0.0.0-old" };
    store[key] = foreign;

    assert.equal(
      getGlobalState("announcer", () => ({})),
      foreign,
    );
    assert.equal(
      getGlobalState("announcer", () => ({})),
      foreign,
    );
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? "", /Multiple versions detected/);

    foreign[metaKey] = null;
    assert.doesNotThrow(() => getGlobalState("announcer", () => ({})));
  } finally {
    console.warn = original;
    delete store[key];
  }
});

test("toReactProps does not collide with Object.prototype keys", () => {
  const protoPayload = JSON.parse(
    '{"tabindex":0,"readonly":true,"toString":"safe","constructor":"filtered","prototype":"filtered","__proto__":{"polluted":true}}',
  ) as Record<string, unknown>;
  const result = toReactProps(protoPayload);
  assert.equal(result.tabIndex, 0);
  assert.equal(result.readOnly, true);
  assert.equal(result.toString, "safe");
  assert.equal(Object.hasOwn(result, "constructor"), false);
  assert.equal(Object.hasOwn(result, "prototype"), false);
  assert.equal(Object.hasOwn(result, "__proto__"), false);
});

test("getDefaultToastStore rejects partial global stores missing getServerSnapshot", () => {
  const globals = globalThis as unknown as {
    window?: unknown;
    document?: unknown;
  };
  const savedWindow = globals.window;
  const savedDocument = globals.document;
  const origWarn = console.warn;
  console.warn = () => {};
  const store = globalThis as unknown as Record<symbol, unknown>;
  const key = Symbol.for("@zealakit/notice-core/v1/default-toast-store");

  try {
    globals.window = {};
    globals.document = {};
    const noop = () => {};
    store[key] = {
      getSnapshot: noop,
      subscribe: noop,
      add: noop,
      update: noop,
      dismiss: noop,
      remove: noop,
      clear: noop,
      configure: noop,
      connect: noop,
      pause: noop,
      resume: noop,
    };
    const resolved = getDefaultToastStore();
    assert.equal(typeof resolved.getServerSnapshot, "function");
    assert.equal(typeof resolved.get, "function");
  } finally {
    console.warn = origWarn;
    delete store[key];
    globals.window = savedWindow;
    globals.document = savedDocument;
  }
});
