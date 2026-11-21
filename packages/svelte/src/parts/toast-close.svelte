<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastCloseProps } from "./types.js";

let { children, ...rest }: ToastCloseProps = $props();
</script>

<ToastPart partName="close" {children} {...rest} />
