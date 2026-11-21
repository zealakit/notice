<script lang="ts">
import { Toast, ToastRegion } from "../../dist/index.js";

let { store }: { store: never } = $props();
</script>

<ToastRegion {store}>
  {#snippet children()}
    <Toast.Root />
  {/snippet}
</ToastRegion>
