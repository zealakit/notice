<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastActionProps } from "./types.js";

let { children, ...rest }: ToastActionProps = $props();
</script>

<ToastPart partName="action" {children} {...rest} />
