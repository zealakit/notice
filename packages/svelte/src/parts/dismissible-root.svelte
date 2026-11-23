<script lang="ts">
import {
  createDismissibleController,
  type DismissibleChangeReason,
  type DismissibleOptions,
  warnOnce,
} from "@zealakit/notice-core";
import { untrack } from "svelte";
import { mergeSvelteProps } from "../normalize-props.js";
import { optionsEqual, reactiveState } from "../state/reactive.js";
import { setDismissibleContext } from "./context.js";
import type { BannerRootProps } from "./types.js";

let {
  kind,
  open = $bindable(),
  defaultOpen = true,
  onOpenChange,
  intent,
  politeness,
  duration,
  pauseOnHover,
  pauseOnFocus,
  pauseWhenHidden,
  animation,
  forceMount = false,
  as: tag = "div",
  announce,
  label,
  id: idProp,
  children,
  ...rest
}: BannerRootProps & { kind: "alert" | "banner" } = $props();

// SSR-stable id (`$props.id()`, Svelte 5.20+). The peer floor is 5.26: older server compilers crash on `bind:` with spread props.
const uid = $props.id();
const name = untrack(() => (kind === "alert" ? "Alert" : "Banner"));
// Controlled when a value was given (that is what `bind:open` does).
const controlled = untrack(() => open !== undefined);

function handleOpenChange(
  next: boolean,
  reason: DismissibleChangeReason,
): void {
  if (controlled) {
    open = next;
  }
  onOpenChange?.(next, reason);
}

const options = (): DismissibleOptions =>
  ({
    kind,
    open,
    defaultOpen,
    onOpenChange: handleOpenChange,
    intent,
    politeness,
    duration,
    pauseOnHover,
    pauseOnFocus,
    pauseWhenHidden,
    announce: kind === "banner" ? announce : undefined,
    label: kind === "banner" ? label : undefined,
    animation,
    id: idProp ?? uid,
  }) as DismissibleOptions;

let applied = options();
const controller = createDismissibleController(applied);
const live = reactiveState(controller.subscribe, controller.getState);
setDismissibleContext({ controller, state: live });

const rootRef = controller.getRootProps().ref;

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
$effect(() => {
  if ((open !== undefined) !== controlled) {
    warnOnce(
      `${kind}-controlled-switch`,
      `${name}.Root changed between controlled and uncontrolled. Pick one for the component's lifetime.`,
    );
  }
});

let el = $state<HTMLElement>();
$effect(() => {
  if (el && rootRef) {
    rootRef(el);
    return () => rootRef(null);
  }
});

const current = $derived(live.current);
const attrs: Record<string, unknown> = $derived.by(() => {
  live.current;
  return mergeSvelteProps(controller.getRootProps(), rest)[0];
});
</script>

{#if current.present || forceMount}
  <svelte:element this={tag} bind:this={el} {...attrs}>
    {@render children?.({ open: current.open, paused: current.paused })}
  </svelte:element>
{/if}
