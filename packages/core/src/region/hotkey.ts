const MODIFIERS = {
  altKey: "Alt",
  ctrlKey: "Ctrl",
  metaKey: "Meta",
  shiftKey: "Shift",
} as const;

type ModifierKey = keyof typeof MODIFIERS;

const isModifier = (key: string): key is ModifierKey =>
  Object.hasOwn(MODIFIERS, key);

/** Every listed code is the pressed key and every listed modifier is down. */
export function matchesHotkey(
  event: KeyboardEvent,
  hotkey: readonly string[],
): boolean {
  return (
    hotkey.length > 0 &&
    hotkey.every((key) => (isModifier(key) ? event[key] : event.code === key))
  );
}

export function hasModifier(hotkey: readonly string[]): boolean {
  return hotkey.some(isModifier);
}

/** `["altKey", "KeyT"]` → `"Alt+T"`; `Key`/`Digit` prefixes are dropped. */
export function hotkeyLabel(hotkey: readonly string[]): string {
  return hotkey
    .map((key) =>
      isModifier(key) ? MODIFIERS[key] : key.replace(/^(Key|Digit)/, ""),
    )
    .join("+");
}

/** True for text inputs, selects, and contenteditable hosts. */
export function isEditable(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element?.tagName) {
    return false;
  }
  return (
    element.isContentEditable === true ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)
  );
}
