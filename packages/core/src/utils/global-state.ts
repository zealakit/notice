/**
 * The page-global state notice keeps — and only these two keys (X5).
 *
 * Each public adapter ships its own bundled copy of Core, so a module-level
 * variable would split per adapter: `toast()` from a React island would not
 * reach a Vue region. Both keys are **notice business state**, not engine
 * semantics (spec §1 rule 4): the engine must not know about toasts, and only
 * notice needs them.
 *
 * - `default-toast-store`: the store behind the imperative `toast` API.
 * - `announcer`: notice's 100 ms merge queue, which folds a burst of toasts into
 *   one engine announcement.
 *
 * Adding a key needs a decision code. Ids, live regions, scroll lock, focus and
 * layers all come from `@zealakit/ui-engine` now.
 *
 * SSR-safe: it only touches `globalThis`, never `window` or `document`, and
 * state is created lazily on first use.
 */
const STATE_VERSION = 1;
const PACKAGE_VERSION = "1.0.0-beta.3";
const STATE_META_KEY = Symbol.for("@zealakit/notice/state-meta");
const WARNED_VERSIONS_KEY = Symbol.for("@zealakit/notice/warned-versions");

type StateMeta = {
  readonly protocol: number;
  readonly version: string;
};

/** The closed set of notice state names (X5). */
export type StateName = "default-toast-store" | "announcer";

type StateValidator<T extends object> = (value: T) => boolean;

declare const process: { env: Record<string, string | undefined> } | undefined;

const warned = new Set<StateName>();

/**
 * Read page-global state, creating it on first use.
 *
 * A value written by another script with the wrong shape is **replaced**, not
 * trusted (the engine's S3 rule), with one development warning per key.
 *
 * @param name One of the two closed state names.
 * @param create Factory called when no usable state exists yet.
 * @param validate Optional shape guard for state read from `globalThis`.
 * @returns The state object.
 */
export function getGlobalState<T extends object>(
  name: StateName,
  create: () => T,
  validate?: StateValidator<T>,
): T {
  const key = Symbol.for(`@zealakit/notice-core/v${STATE_VERSION}/${name}`);
  const store = globalThis as unknown as Record<symbol, unknown>;
  const existing = store[key] as T | undefined;
  const isDev =
    typeof process === "undefined"
      ? false
      : process.env.NODE_ENV !== "production";

  if (existing !== undefined) {
    if (
      typeof existing === "object" &&
      existing !== null &&
      (validate === undefined || validate(existing))
    ) {
      const meta = (existing as Record<symbol, StateMeta | undefined>)[
        STATE_META_KEY
      ];
      if (isDev && meta !== undefined && meta.version !== PACKAGE_VERSION) {
        let warnedVersions = store[WARNED_VERSIONS_KEY] as
          | Set<string>
          | undefined;
        if (!(warnedVersions instanceof Set)) {
          warnedVersions = new Set<string>();
          store[WARNED_VERSIONS_KEY] = warnedVersions;
        }
        const pairKey = `${name}:${meta.version}->${PACKAGE_VERSION}`;
        if (!warnedVersions.has(pairKey)) {
          warnedVersions.add(pairKey);
          console.warn(
            `[@zealakit/notice] Multiple versions detected for "${name}" (${meta.version} vs ${PACKAGE_VERSION}).`,
          );
        }
      }
      return existing;
    }
    if (isDev) {
      if (!warned.has(name)) {
        warned.add(name);
        console.warn(
          `[@zealakit/notice-core] Replaced malformed page-global state "${name}". ` +
            "Another script wrote a value notice cannot use.",
        );
      }
    }
  }
  const value = create();
  if (Object.isExtensible(value)) {
    Object.defineProperty(value, STATE_META_KEY, {
      value: Object.freeze({
        protocol: STATE_VERSION,
        version: PACKAGE_VERSION,
      }),
    });
  }
  store[key] = value;
  return value;
}
