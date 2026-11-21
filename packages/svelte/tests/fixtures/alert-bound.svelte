<script lang="ts">
import { Alert } from "../../dist/index.js";

let {
  open: initial = true,
  onOpenChange,
  ...rest
}: {
  open?: boolean;
  onOpenChange?: (open: boolean, reason: string) => void;
  [key: string]: unknown;
} = $props();
let open = $state(true);
$effect.pre(() => {
  open = initial;
});

export function isOpen(): boolean {
  return open;
}
export function setOpen(value: boolean): void {
  open = value;
}
</script>

<Alert.Root bind:open {onOpenChange} {...rest}>
  {#snippet children({ open: shown, paused })}
    <Alert.Title>Heads up</Alert.Title>
    <Alert.Description>Check it</Alert.Description>
    <Alert.Progress />
    <Alert.Action data-testid="action">Retry</Alert.Action>
    <Alert.Close>×</Alert.Close>
    <span data-scope={`${shown}/${paused}`}></span>
  {/snippet}
</Alert.Root>
