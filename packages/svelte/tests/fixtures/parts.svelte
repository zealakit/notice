<script lang="ts">
import { Toast, ToastRegion } from "../../dist/index.js";

let { store, closeLabel }: { store: never; closeLabel?: string } = $props();
</script>

<ToastRegion {store}>
  {#snippet children(toast)}
    <Toast.Root {toast} class="root" data-extra="1">
      <Toast.Title class="t" />
      <Toast.Description />
      <Toast.Action />
      <Toast.Close label={closeLabel} />
      <Toast.Progress />
    </Toast.Root>
  {/snippet}
</ToastRegion>
