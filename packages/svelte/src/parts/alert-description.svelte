<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertDescriptionProps } from "./types.js";

let { children, ...rest }: AlertDescriptionProps = $props();
</script>

<DismissiblePart kind="Alert" partName="description" {children} {...rest} />
