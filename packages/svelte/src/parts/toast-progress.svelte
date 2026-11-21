<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastProgressProps } from "./types.js";

let { children, ...rest }: ToastProgressProps = $props();
</script>

<ToastPart partName="progress" {children} {...rest} />
