<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastProgressProps } from "./types.js";

let props: ToastProgressProps = $props();
</script>

<ToastPart partName="progress" {...props} />
