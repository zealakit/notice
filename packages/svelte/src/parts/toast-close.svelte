<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastCloseProps } from "./types.js";

let props: ToastCloseProps = $props();
</script>

<ToastPart partName="close" {...props} />
