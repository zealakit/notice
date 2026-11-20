# Plan 02 · part 2: timers, pause sources, imperative `toast` API, default store

Status: **proposal — not implemented**.

Order: **02-2**. Runs after `02-core-store-1.md` and fills its ⏱ hooks.

Scope: `packages/core/src/timer/**`, `packages/core/src/api/**`,
`packages/core/src/store/default-store.ts`, store wiring in `create-toast-store.ts`,
`packages/core/tests/{timer,pause,api,promise,default-store,bundled-copies}*.test.ts`.

**Scope rule:** still DOM-free. Pause *sources* are named here; the DOM events that raise them
(hover, focus, visibility, blur, swipe) belong to the region controller (03-1). Only
`setTimeout`/`clearTimeout`/`Date.now` are used, so tests drive time with
`node:test` `mock.timers` (no clock injection API).

---

## 1. Timer — `timer/create-timer.ts`

```ts
type Timer = {
  start(duration: number): void;  // (re)start from full duration
  pause(): void;                  // keep remaining
  resume(): void;                 // continue from remaining
  stop(): void;                   // clear, remaining = duration
  readonly remaining: number;     // ms left (live while running: duration - elapsed)
  readonly running: boolean;
};
function createTimer(onElapsed: () => void): Timer;
```

- `duration === Infinity` → never schedules; `running` false; `remaining` Infinity.
- `pause()` when not running and `resume()` when not paused are no-ops.
- Uses `Date.now()` deltas; `remaining` never goes below 0.
- Internal to Core (not in the barrel).

---

## 2. Scheduling rules inside the store

Each `open` toast owns one `Timer` in the internal entry.

A toast's timer **runs** iff all hold:
1. state is `open` (not `queued`, not `closing`),
2. `connect()` count > 0 (a region is mounted — toasts fired before mount don't expire unseen),
3. the store pause set is empty (§3),
4. `duration` is finite.

Transitions:

| Event | Effect |
| --- | --- |
| toast becomes `open` (add / promotion) | `start(duration)` if conditions 2–4 hold, else armed with full remaining |
| first `connect()` | start/resume every armed open toast |
| last disconnect | `pause()` every running timer |
| `pause(source)` makes the set non-empty | `pause()` all running timers |
| `resume(source)` empties the set | `resume()` all paused timers |
| `update` changes effective duration or intent | `start(newDuration)` (full restart) if running/armed |
| timer elapses | `dismiss(id, "timeout")` |
| dismiss / remove | `stop()` and drop |

Each record additionally exposes nothing about time; **progress** is read through
`store.getTiming(id)`:

```ts
getTiming(id: ToastId): { duration: number; remaining: number; running: boolean } | undefined;
```

Added to `ToastStore` (plan 02-1 §2 surface gains this one method). Used by the Progress part
(03-2 §1.6) to write `--notice-remaining` / `--notice-progress` at state changes.

---

## 3. Pause sources — `timer/pause-set.ts`

`PauseSource = "hover" | "focus" | "hidden" | "blur" | "swipe" | "manual"` (01 §3).

- The store holds a `Set<PauseSource>`. `pause(source = "manual")` adds, `resume(source =
  "manual")` deletes. Calls are idempotent per source (adding "hover" twice needs only one
  `resume("hover")`).
- `snapshot.paused` = set non-empty. A change in `paused` emits (so `data-paused` updates).
- Pause is **store-wide** (all visible toasts pause together, matching hover-to-read
  expectations). Per-toast pause is not offered.
- `manual` is the public use case (e.g. pause while a modal is open).

---

## 4. Imperative API — `api/create-toast-api.ts`

```ts
export type ToastMessage<T> = T;   // positional message becomes `title`

export type ToastFn<T> = {
  (message: T, options?: ToastOptions<T>): ToastId;              // intent "neutral"
  info(message: T, options?: ToastOptions<T>): ToastId;
  success(message: T, options?: ToastOptions<T>): ToastId;
  warning(message: T, options?: ToastOptions<T>): ToastId;
  error(message: T, options?: ToastOptions<T>): ToastId;
  loading(message: T, options?: ToastOptions<T>): ToastId;
  promise<R>(input: Promise<R> | (() => Promise<R>), states: ToastPromiseStates<T, R>, options?: ToastOptions<T>): ToastPromiseResult<R>;
  update(id: ToastId, patch: ToastUpdate<T>): boolean;
  dismiss(id?: ToastId): void;
  /** The store this API writes to. */
  readonly store: ToastStore<T>;
};

export function createToastApi<T = unknown>(store: ToastStore<T>): ToastFn<T>;
```

Rules:
- `message` is always `title`. Passing `options.title` as well throws
  `TypeError("[notice] Pass the title either as the message or as options.title, not both.")`
  (no silent precedence rule to remember).
- Intent shortcuts override `options.intent` (`toast.success(msg, { intent: "error" })` →
  success; documented).
- `dismiss(id?)` always uses reason `"programmatic"`.
- `createToastApi` is cheap and stateless: every adapter creates its own typed API over the
  **same** default store (§5), so `toast` from React and `toast` from Vue on one page write to
  one queue.

### 4.1 `toast.promise` — `api/promise.ts`

```ts
export type ToastPromiseState<T, R> =
  | T                                                   // content → title
  | ToastUpdate<T>                                      // full patch
  | ((value: R) => T | ToastUpdate<T>);                 // derived

export type ToastPromiseStates<T, R> = {
  loading: T | ToastUpdate<T>;
  success?: ToastPromiseState<T, R>;
  error?: ToastPromiseState<T, unknown>;
};

export type ToastPromiseResult<R> = { id: ToastId; result: Promise<R> };
```

Flow:
1. `input` function is called synchronously; a sync throw is treated as a rejection.
2. Add a `loading` toast (duration Infinity unless `options.duration`/the loading patch sets it).
3. On resolve → `update(id, { intent: "success", ...resolved })`; on reject →
   `update(id, { intent: "error", ...resolved })`. Duration resets per 02-1 §2.2.
4. If the matching state is omitted → `dismiss(id)` (reason `programmatic`).
5. If the toast was dismissed or removed before settling → the settle step is skipped (no
   resurrection).
6. A state is "a patch" when it is a plain object whose own keys are all `ToastUpdate` keys;
   otherwise it is content. Content-vs-patch detection lives in one helper
   `isToastUpdate(value)` with tests (a React element or VNode is never a plain patch: check
   `Object.getPrototypeOf(value) === Object.prototype` and no `$$typeof` / `__v_isVNode`).
7. `result` resolves/rejects exactly like the input (rejection is **not** swallowed; add a
   noop `.catch` internally so an unobserved `result` does not raise an unhandled rejection on
   its own — the caller's original promise still behaves normally).

---

## 5. Default store — `store/default-store.ts`

```ts
export function getDefaultToastStore<T = unknown>(): ToastStore<T>;
```

- Created lazily through `getGlobalState("default-toast-store", () => createToastStore())`, so
  every bundled Core copy on a page shares it (Overlay pattern).
- Never destroyed by adapters; `configure()` is how apps set `limit`/`duration`/`overflow`.
- **Server rendering:** calling `toast()` on the server is allowed (no throw) but the
  toast lives in the process-global store. To avoid leaking between requests:
  - regions always render the server snapshot (empty) during SSR (02-1 §4);
  - when `!isBrowser()`, `createToastApi` over the **default** store logs
    `warnOnce("ssr-toast", "toast() was called during server rendering; it is ignored. Call it
    from an effect or event handler, or pass an explicit store.")` and returns the id without
    adding. Explicit stores (`createToastStore`) work normally on the server (tests, SSR
    isolation).
- Tests reset it with `getDefaultToastStore().clear()` and `configure` back to defaults.

---

## 6. Exports

Core barrel adds: `createToastApi`, `getDefaultToastStore`, types `ToastFn`,
`ToastPromiseStates`, `ToastPromiseState`, `ToastPromiseResult`, `PauseSource`. `createTimer`
and `isToastUpdate` stay internal (imported by path inside Core only).

Each adapter will export (plans 04–07):

```ts
export const toast: ToastFn<AdapterContent> = createToastApi(getDefaultToastStore());
export { createToastStore, getDefaultToastStore } from "@zealakit/notice-core";
```

---

## 7. Tests

All timing tests use `mock.timers.enable({ apis: ["setTimeout", "Date"] })`.

| File | Cases |
| --- | --- |
| `timer.test.ts` | start/pause/resume/stop; remaining math; Infinity never fires; idempotent pause/resume |
| `store-timers.test.ts` | no region → never expires; connect starts; disconnect pauses; queued doesn't tick; promotion starts full duration; update restarts; loading → success starts default; elapsed → reason `timeout`; `getTiming` values |
| `pause.test.ts` | per-source idempotency; hover+focus both needed to resume; `snapshot.paused` emits on change; manual default source |
| `api.test.ts` | each shortcut sets intent; shortcut overrides `options.intent`; message → title; title twice throws; `update`/`dismiss` delegate; `.store` identity |
| `promise.test.ts` | resolve/reject flows; function input; sync throw; omitted state dismisses; dismissed before settle → no update; content vs patch detection (string, object patch, function, fake React element, fake VNode); `result` mirrors input; no unhandled rejection |
| `default-store.test.ts` | lazy singleton; `configure` persists; SSR guard warns once and doesn't add (run without DOM globals); explicit store works without DOM |
| `bundled-copies.test.ts` | copy `dist` twice into temp dirs, import both: `getDefaultToastStore()` is the same object; ids don't collide (Overlay's test, adapted) |

## 8. Done when

Core `typecheck`/`test` pass; `toast.success("x")` against a connected store dismisses after
5000 ms in a mock-timer test; bundled-copies test passes.
