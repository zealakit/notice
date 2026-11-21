import { type ComponentPublicInstance, nextTick } from "vue";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";

const wrappers: VueWrapper<ComponentPublicInstance>[] = [];

/** Mount attached to the document so focus and events behave; `cleanup()` unmounts all. */
export function mountAttached(
  component: unknown,
  options: Record<string, unknown> = {},
) {
  const wrapper = mount(component as never, {
    attachTo: document.body,
    ...options,
  }) as VueWrapper<ComponentPublicInstance>;
  wrappers.push(wrapper);
  return wrapper;
}

export function cleanup(): void {
  for (const wrapper of wrappers.splice(0)) {
    wrapper.unmount();
  }
  document.body.replaceChildren();
}

export const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Let Vue flush pending renders. */
export async function settle(): Promise<void> {
  await nextTick();
  await flushPromises();
}
