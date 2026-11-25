<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastActionProps } from "./types.js";

let props: ToastActionProps = $props();
</script>

<ToastPart partName="action" {...props} />
