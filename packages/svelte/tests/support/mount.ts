import { flushSync, mount, tick, unmount } from "svelte";

type Handle = Record<string, unknown>;
const mounted: Handle[] = [];

/** Mount a (compiled) component into the document; `cleanup()` unmounts everything. */
export function mountComponent<T extends Handle = Handle>(
  component: unknown,
  props: Record<string, unknown> = {},
): { target: HTMLElement; instance: T } {
  const target = document.createElement("div");
  document.body.append(target);
  const instance = mount(component as never, { target, props }) as T;
  mounted.push(instance);
  flushSync();
  return { target, instance };
}

export function cleanup(): void {
  for (const instance of mounted.splice(0)) {
    unmount(instance as never);
  }
  document.body.replaceChildren();
}

export const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Flush pending effects and renders. */
export async function settle(): Promise<void> {
  flushSync();
  await tick();
  flushSync();
}
