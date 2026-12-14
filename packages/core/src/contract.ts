export const CONTRACT_VERSION = "1.0.0" as const;

export type ReactPropAliasMap = Readonly<Record<string, string>>;

export const REACT_PROP_NAMES: ReactPropAliasMap = Object.freeze({
  tabindex: "tabIndex",
  readonly: "readOnly",
});

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function toReactProps<T extends Record<string, unknown>>(
  props: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const mapped = Object.hasOwn(REACT_PROP_NAMES, key)
      ? REACT_PROP_NAMES[key]
      : key;
    const targetKey = mapped ?? key;
    if (FORBIDDEN_KEYS.has(targetKey)) {
      continue;
    }
    if (targetKey !== key && Object.hasOwn(props, targetKey)) {
      continue;
    }
    Object.defineProperty(out, targetKey, {
      value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

export const PRIMITIVE_CONTRACT = Object.freeze({
  version: CONTRACT_VERSION,
  reactPropNames: REACT_PROP_NAMES,
  toReactProps,
});
