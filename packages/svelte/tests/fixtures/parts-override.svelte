<script lang="ts">
import { Toast, ToastRegion } from "../../dist/index.js";

let { store }: { store: never } = $props();
</script>

<ToastRegion {store}>
  {#snippet children(toast)}
    <Toast.Root id={toast.id}>
      <Toast.Title>Override</Toast.Title>
      <Toast.Description as="p" />
      <Toast.Action altText="Own">Go</Toast.Action>
    </Toast.Root>
  {/snippet}
</ToastRegion>
