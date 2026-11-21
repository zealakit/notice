<script lang="ts">
import {
  createRegionController,
  type ToastRecord,
  type ToastRegionOptions,
} from "@zealakit/notice-core";
import { mergeSvelteProps } from "../normalize-props.js";
import { optionsEqual, reactiveState } from "../state/reactive.js";
import { setRegionContext } from "./context.js";
import DefaultToast from "./default-toast.svelte";
import type { NoticeContent, ToastRegionProps } from "./types.js";

let {
  store,
  label,
  hotkey,
  position,
  swipeDirection,
  swipeThreshold,
  pauseOnHover,
  pauseOnFocus,
  pauseWhenHidden,
  expanded,
  gap,
  animation,
  as: tag = "section",
  listProps,
  children,
  ...rest
}: ToastRegionProps = $props();

const options = (): ToastRegionOptions =>
  ({
    store,
    label,
    hotkey,
    position,
    swipeDirection,
    swipeThreshold,
    pauseOnHover,
    pauseOnFocus,
    pauseWhenHidden,
    expanded,
    gap,
    animation,
  }) as ToastRegionOptions;

let applied = options();
const controller = createRegionController(applied);
const live = reactiveState(controller.subscribe, controller.getState);
setRegionContext({ controller, state: live });

// Core's refs keep one identity, so these never re-run on state changes.
const regionRef = controller.getRegionProps().ref;
const listRef = controller.getListProps().ref;

$effect(() => {
  const next = options();
  if (
    !optionsEqual(
      applied as Record<string, unknown>,
      next as Record<string, unknown>,
    )
  ) {
    applied = next;
    controller.setOptions(next);
  }
});
$effect(() => () => controller.destroy());

let region = $state<HTMLElement>();
let list = $state<HTMLElement>();
$effect(() => {
  if (region && regionRef) {
    regionRef(region);
    return () => regionRef(null);
  }
});
$effect(() => {
  if (list && listRef) {
    listRef(list);
    return () => listRef(null);
  }
});

const current = $derived(live.current);
const regionProps = $derived.by(() => {
  live.current;
  return mergeSvelteProps(controller.getRegionProps(), rest)[0];
});
const listAttrs = $derived.by(() => {
  live.current;
  return mergeSvelteProps(
    controller.getListProps(),
    (listProps ?? {}) as Record<string, unknown>,
  )[0];
});
</script>

<svelte:element this={tag} bind:this={region} {...regionProps}>
  <ol bind:this={list} {...listAttrs}>
    {#each current.snapshot.toasts as toast, index (toast.id)}
      {#if children}
        {@render children(toast as ToastRecord<NoticeContent>, index)}
      {:else}
        <DefaultToast toast={toast as ToastRecord<NoticeContent>} />
      {/if}
    {/each}
  </ol>
</svelte:element>
