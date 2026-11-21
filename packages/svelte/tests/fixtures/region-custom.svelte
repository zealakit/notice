<script lang="ts">
import { Toast, ToastRegion } from "../../dist/index.js";

let { store, ...rest }: { store: never; [key: string]: unknown } = $props();
</script>

<ToastRegion {store} {...rest}>
  {#snippet children(toast, index)}
    <Toast.Root {toast} data-index-from-slot={index}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  {/snippet}
</ToastRegion>
