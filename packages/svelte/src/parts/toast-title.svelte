<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastTitleProps } from "./types.js";

let props: ToastTitleProps = $props();
</script>

<ToastPart partName="title" {...props} />
