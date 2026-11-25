<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertActionProps } from "./types.js";

let props: AlertActionProps = $props();
</script>

<DismissiblePart kind="Alert" partName="action" {...props} />
