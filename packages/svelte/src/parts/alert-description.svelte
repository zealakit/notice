<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertDescriptionProps } from "./types.js";

let props: AlertDescriptionProps = $props();
</script>

<DismissiblePart kind="Alert" partName="description" {...props} />
