<script lang="ts">
import { type ToastStore, Toast, ToastRegion } from "../../dist/index.js";

let { store }: { store: ToastStore<never> } = $props();

export function add(): void {
  (store as unknown as ToastStore<unknown>).add({ id: "s", title: bold });
}
</script>

{#snippet bold()}<b>Bold</b>{/snippet}

<ToastRegion {store}>
  {#snippet children(toast)}
    <Toast.Root {toast}><Toast.Title /></Toast.Root>
  {/snippet}
</ToastRegion>
