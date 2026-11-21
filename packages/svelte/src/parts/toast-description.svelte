<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastDescriptionProps } from "./types.js";

let { children, ...rest }: ToastDescriptionProps = $props();
</script>

<ToastPart partName="description" {children} {...rest} />
