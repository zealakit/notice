<script lang="ts">
import type { ToastId, ToastRecord } from "@zealakit/notice-core";
import { mergeSvelteProps } from "../normalize-props.js";
import { getRegionContext, setItemContext } from "./context.js";
import type { NoticeContent, ToastRootProps } from "./types.js";

let {
  toast,
  id: idProp,
  as: tag = "li",
  children,
  ...rest
}: ToastRootProps = $props();

const region = getRegionContext("Toast.Root");
const id: ToastId = $derived.by(() => {
  const value = toast?.id ?? idProp;
  if (value === undefined) {
    throw new Error("[notice-svelte] <Toast.Root> needs a `toast` or an `id`.");
  }
  return value;
});
const record: ToastRecord<NoticeContent> | undefined = $derived(
  toast ??
    (region.state.current.snapshot.toasts.find((t) => t.id === id) as
      | ToastRecord<NoticeContent>
      | undefined),
);
setItemContext({
  get id() {
    return id;
  },
  get toast() {
    return record;
  },
});

const ref = $derived(region.controller.getToastProps(id).ref);
const attrs: Record<string, unknown> = $derived.by(() => {
  region.state.current;
  return mergeSvelteProps(region.controller.getToastProps(id), rest)[0];
});

let el = $state<HTMLElement>();
$effect(() => {
  const current = ref;
  if (el && current) {
    current(el);
    return () => current(null);
  }
});
</script>

<svelte:element this={tag} bind:this={el} {...attrs}>
  {@render children?.()}
</svelte:element>
