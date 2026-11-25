<script lang="ts">
import type { ElementProps } from "@zealakit/notice-core";
import { untrack } from "svelte";
import { mergeSvelteProps } from "../normalize-props.js";
import { getItemContext, getRegionContext } from "./context.js";
import type { ToastPartProps } from "./types.js";

let {
  partName,
  as: tag,
  altText,
  label,
  children,
  ...rest
}: ToastPartProps = $props();

const NAMES = {
  title: "Toast.Title",
  description: "Toast.Description",
  action: "Toast.Action",
  close: "Toast.Close",
  progress: "Toast.Progress",
} as const;
const DEFAULT_TAGS = {
  title: "div",
  description: "div",
  action: "button",
  close: "button",
  progress: "div",
} as const;

const region = getRegionContext(untrack(() => NAMES[partName]));
const item = getItemContext(untrack(() => NAMES[partName]));

function coreProps(): ElementProps {
  const { controller } = region;
  switch (partName) {
    case "title":
      return controller.getTitleProps(item.id);
    case "description":
      return controller.getDescriptionProps(item.id);
    case "action":
      return controller.getActionProps(item.id, {
        altText: altText ?? item.toast?.action?.altText ?? "",
      });
    case "close":
      return controller.getCloseProps(item.id, label === undefined ? {} : { label: label });
    default:
      return controller.getProgressProps(item.id);
  }
}

// Default content applies only without children; no content and no children renders nothing.
const content = $derived.by(() => {
  const record = item.toast;
  if (partName === "title") return record?.title;
  if (partName === "description") return record?.description;
  if (partName === "action") return record?.action?.label;
  return undefined;
});
const renders = $derived(
  partName === "close" ||
    partName === "progress" ||
    Boolean(children) ||
    (content !== undefined && content !== null),
);

const ref = $derived(coreProps().ref);
const attrs: Record<string, unknown> = $derived.by(() => {
  region.state.current;
  return mergeSvelteProps(coreProps(), rest)[0];
});

let el = $state<HTMLElement>();
$effect(() => {
  const current = ref;
  if (renders && el && current) {
    current(el);
    return () => current(null);
  }
});
</script>

{#if renders}
  <svelte:element this={tag ?? DEFAULT_TAGS[partName]} bind:this={el} {...attrs}>
    {#if children}
      {@render children({ toast: item.toast })}
    {:else if typeof content === "string"}
      {content}
    {:else if content}
      {@render content()}
    {/if}
  </svelte:element>
{/if}
