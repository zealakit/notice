<script lang="ts">
import ToastPart from "./toast-part.svelte";
import type { ToastDescriptionProps } from "./types.js";

let props: ToastDescriptionProps = $props();
</script>

<ToastPart partName="description" {...props} />
