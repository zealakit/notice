<script lang="ts">
import { untrack } from "svelte";
import { mergeSvelteProps } from "../normalize-props.js";
import { getDismissibleContext } from "./context.js";
import type { AlertPartProps } from "./types.js";

type Part = "title" | "description" | "action" | "close" | "progress";

let {
  kind,
  partName,
  as: tag,
  label,
  children,
  ...rest
}: AlertPartProps & { kind: "Alert" | "Banner"; partName: Part } = $props();

const PART_NAMES = {
  title: "Title",
  description: "Description",
  action: "Action",
  close: "Close",
  progress: "Progress",
} as const;
const DEFAULT_TAGS = {
  title: "div",
  description: "div",
  action: "button",
  close: "button",
  progress: "div",
} as const;

// The kind and part never change for one component instance.
const { controller, state: live } = untrack(() =>
  getDismissibleContext(kind, PART_NAMES[partName]),
);

function coreProps() {
  switch (partName) {
    case "title":
      return controller.getTitleProps();
    case "description":
      return controller.getDescriptionProps();
    case "action":
      return controller.getActionProps();
    case "close":
      return controller.getCloseProps(label === undefined ? {} : { label: label });
    default:
      return controller.getProgressProps();
  }
}

const ref = $derived(coreProps().ref);
const attrs: Record<string, unknown> = $derived.by(() => {
  live.current;
  return mergeSvelteProps(coreProps(), rest)[0];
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

<svelte:element this={tag ?? DEFAULT_TAGS[partName]} bind:this={el} {...attrs}>
  {@render children?.()}
</svelte:element>
