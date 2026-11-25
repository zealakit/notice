<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertCloseProps } from "./types.js";

let props: AlertCloseProps = $props();
</script>

<DismissiblePart kind="Alert" partName="close" {...props} />
