<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastTitleProps } from "./types.js";

let { children, ...rest }: ToastTitleProps = $props();
</script>

<ToastPart partName="title" {children} {...rest} />
