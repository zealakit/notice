# Plan 02 · part 1: `createToastStore` — records, queue, snapshot, subscription

Status: **proposal — not implemented**.

Order: **02-1**. Runs after `01-core-contracts.md`. Part 2 (`02-core-store-2.md`) adds timers,
pause sources, the imperative `toast` API and the default store on top of this file's store.

Scope: `packages/core/src/store/{create-toast-store,queue,snapshot}.ts`,
`packages/core/src/store/index.ts`, `packages/core/tests/store-*.test.ts`.

**Scope rule:** the store is framework-free, DOM-free and synchronous. It never touches
`window`/`document`; it is safe to create and use in Node (SSR, tests, workers). Timers are
**not** in this part: `duration` is stored and validated, but nothing auto-dismisses until
02-2 wires the scheduler into the hooks marked ⏱ below.

---

## 1. Factory

```ts
export function createToastStore<TContent = unknown>(
  options?: ToastStoreOptions,
): ToastStore<TContent>;

export type ToastStoreOptions = {
  /** Max toasts in state "open" at once. Integer ≥ 1. Default 3. */
  limit?: number;
  /** What happens when a toast is added while `limit` toasts are open. Default "queue". */
  overflow?: "queue" | "dismiss-oldest";
  /** Default auto-dismiss in ms for non-loading toasts. Finite > 0 or Infinity. Default 5000. */
  duration?: number;
};
```

Validation (throws at creation and in `configure`):
- `limit`: integer ≥ 1 → else `RangeError("[notice-core] limit must be an integer ≥ 1.")`.
- `duration`: `Infinity` or finite > 0 → else `RangeError("[notice-core] duration must be a
  positive number of milliseconds or Infinity.")`. The same check applies to per-toast
  `duration`.
- `overflow`: one of the two literals → else `TypeError`.

Constants: `DEFAULT_TOAST_LIMIT = 3`, `DEFAULT_TOAST_DURATION = 5000`.

---

## 2. Store surface

```ts
export type ToastStore<TContent = unknown> = {
  add(options: ToastOptions<TContent>): ToastId;
  update(id: ToastId, patch: ToastUpdate<TContent>): boolean;
  dismiss(id?: ToastId, reason?: ToastDismissReason): void;
  remove(id: ToastId): void;
  clear(): void;
  get(id: ToastId): ToastRecord<TContent> | undefined;
  getTiming(id: ToastId): { duration: number; remaining: number; running: boolean } | undefined; // 02-2 §2
  getSnapshot(): ToastStoreSnapshot<TContent>;
  getServerSnapshot(): ToastStoreSnapshot<TContent>;
  subscribe(listener: () => void): () => void;
  configure(options: ToastStoreOptions): void;
  getOptions(): Readonly<Required<ToastStoreOptions>>;
  connect(): () => void;               // region attach (§6)
  pause(source?: PauseSource): void;   // 02-2
  resume(source?: PauseSource): void;  // 02-2
  destroy(): void;
};

export type ToastStoreSnapshot<TContent = unknown> = Readonly<{
  /** Toasts in state "open" or "closing", oldest → newest. */
  toasts: readonly ToastRecord<TContent>[];
  /** Number of toasts waiting in state "queued". */
  queued: number;
  /** True while any pause source is active (02-2). */
  paused: boolean;
}>;
```

### 2.1 `add(options)`

1. `assertIntent`, validate `duration`.
2. **Upsert:** if `options.id` matches an existing record in state `open` or `queued`, call
   `update(id, rest)` and return the id. If it matches a `closing` record, that record is
   removed immediately (no exit wait) and a fresh record is added with the same id.
3. Build the record (01 §2) with defaults: `intent` `"neutral"`, `dismissible` `true`,
   `politeness` from `resolvePoliteness`, `duration` = options → `Infinity` for `loading` →
   store default, `revision` 0, `createdAt = updatedAt = Date.now()`.
4. Admission (§3) decides `open` or `queued`.
5. Emit once. ⏱ start timer if `open`.

### 2.2 `update(id, patch)`

- Unknown id or `closing` → return `false`, no emit.
- Merge shallowly; `undefined` in the patch **clears** `title`/`description`/`action`/`meta`
  only when the key is present (`"title" in patch`), otherwise keeps the old value.
- `revision` +1 when `intent`, `title`, `description` or `action` changed.
- `politeness` recomputed from the new intent unless the patch or the original options set it
  explicitly (track an internal `explicitPoliteness` flag).
- Duration rule: explicit `patch.duration` wins; else if intent changed **from `loading`** to
  something else, duration resets to the store default; else unchanged. ⏱ restart the timer
  when the effective duration or intent changed.
- `updatedAt = Date.now()`. Emit once. Return `true`.

### 2.3 `dismiss(id?, reason = "programmatic")`

- With `id`: `queued` → removed directly (never shown, `onDismiss` still fires with the
  reason). `open` → state `closing`, `dismissReason = reason`, ⏱ timer cleared, `onDismiss`
  fires **once**. `closing` / unknown → no-op.
- Without `id`: every `open` and `queued` toast, in creation order, one emit total.
- After closing an `open` toast, promotion (§3.2) runs in the same emit.
- `reason` values the user cannot trigger by policy: when `dismissible === false`, reasons
  `close`, `escape`, `swipe` are ignored (no-op, returns silently). `timeout`, `action`,
  `limit`, `programmatic` always work.
- **No region connected** (`connect` count 0): `open` → removed immediately instead of
  `closing`, because nothing can play an exit.

### 2.4 `remove(id)`

Removes the record in any state immediately, without exit. Regions call it when the exit
finished (03-1 §6). If the record was `open`, `onDismiss` fires with `"programmatic"` first
and promotion runs. Emits once.

### 2.5 `clear()`

`dismiss()` for all, then `remove` every record (no exits). One emit. Used by tests and by
`destroy`.

### 2.6 `configure(options)` / `getOptions()`

Validates and merges. Lowering `limit` below the current open count does **not** close open
toasts; it only stops promotion until the count drops. Raising it promotes queued toasts
immediately. Changing `duration` affects toasts added later only.

### 2.7 `destroy()`

`clear()`, drops all listeners, marks the store destroyed; later calls to `add` throw
`Error("[notice-core] store destroyed")`, other methods no-op. The default store (02-2) is
never destroyed by adapters.

---

## 3. Queue and admission — `store/queue.ts`

Pure functions over an ordered `Map<ToastId, InternalEntry>` (insertion order = creation
order). `InternalEntry = { record, onDismiss, explicitPoliteness }`.

### 3.1 Admission on `add`

| Open count < limit | overflow | Result |
| --- | --- | --- |
| yes | any | new toast `open` |
| no | `queue` | new toast `queued` (FIFO) |
| no | `dismiss-oldest` | oldest `open` → `dismiss(id, "limit")`; new toast `open` |

`closing` toasts never count toward `limit`.

### 3.2 Promotion

Whenever the open count drops (dismiss, remove, limit raised), promote the oldest `queued`
toasts until the count reaches `limit`. A promoted toast keeps its original `createdAt` but its
position in `snapshot.toasts` is by **promotion time** (it appears as the newest), so
stacking order matches what the user sees. Implementation: move the entry to the end of the
map on promotion. ⏱ start its timer.

---

## 4. Snapshot — `store/snapshot.ts`

- The snapshot object is **referentially stable** between changes and replaced on every emit
  (required by React `useSyncExternalStore` and cheap for Vue/Svelte).
- `toasts` holds records in `open` and `closing` state only, ordered as in §3.2.
- Records are new objects whenever they change, and the same objects when they don't (so
  keyed rendering and memo work).
- `getServerSnapshot()` returns one frozen module constant
  `{ toasts: [], queued: 0, paused: false }` for **every** store. Regions render nothing on
  the server, which keeps hydration consistent regardless of server-side `toast()` calls
  (02-2 §5).
- Batch: all mutations inside one public call produce exactly one emit.

---

## 5. Subscription

`subscribe(listener)` returns an idempotent unsubscribe. Listeners run synchronously after
the mutation, in subscription order, through `createEmitter` (01 §5). Re-entrant calls (a
listener calling `toast.dismiss`) are allowed: the nested mutation emits after the current
emit loop finishes (queue a flag, loop until clean), so listeners always see a consistent
snapshot.

---

## 6. Region connection

`connect()` increments a counter and returns a disconnect function (idempotent). Rules:
- Count > 0 is what lets timers run (02-2 §2) and enables `closing` exits (§2.3).
- Count > 1 → `warnOnce("multi-region", "Two ToastRegions are connected to the same store;
  each toast will render twice. Pass a separate store to each region.")`.
- When the count returns to 0, every `closing` record is removed immediately (no region will
  finish its exit).

---

## 7. Exports (`store/index.ts`)

`createToastStore`, `DEFAULT_TOAST_LIMIT`, `DEFAULT_TOAST_DURATION`, types
`ToastStore`, `ToastStoreOptions`, `ToastStoreSnapshot`. `queue.ts` and `snapshot.ts` are
internal (not in the Core barrel).

---

## 8. Tests

| File | Cases |
| --- | --- |
| `store-add.test.ts` | defaults; intent validation; duration validation (0, -1, NaN throw; Infinity ok); loading → Infinity; politeness by intent; upsert on open/queued id; re-add over closing id |
| `store-update.test.ts` | unknown/closing → false; shallow merge; `"title" in patch` clears; revision bumps only on content/intent; politeness follows intent unless explicit; loading → success resets duration; explicit duration wins |
| `store-dismiss.test.ts` | single, all, queued never shown but `onDismiss` fires; `onDismiss` once; `dismissible: false` ignores close/escape/swipe; no region → immediate removal; closing → remove on `remove()` |
| `store-queue.test.ts` | limit 1/3; FIFO queue; promotion moves to end; `dismiss-oldest` uses reason `limit`; closing doesn't count; configure lower/raise limit |
| `store-snapshot.test.ts` | stable reference without change; new reference after change; untouched records keep identity; server snapshot constant & shared across stores; one emit per public call |
| `store-subscribe.test.ts` | unsubscribe idempotent; re-entrant dismiss inside listener emits after loop; throwing listener isolated |
| `store-connect.test.ts` | count; warning on second connect (once); disconnect to 0 removes closing |
| `store-destroy.test.ts` | add throws after destroy; others no-op; listeners dropped |

## 9. Done when

Core `typecheck` + `test` pass; the store is exported from the Core barrel; no DOM global is
referenced under `src/store/` (`grep -R "window\|document" packages/core/src/store` is empty).
