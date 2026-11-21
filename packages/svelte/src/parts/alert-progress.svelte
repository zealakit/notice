<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertProgressProps } from "./types.js";

let { children, ...rest }: AlertProgressProps = $props();
</script>

<DismissiblePart kind="Alert" partName="progress" {children} {...rest} />
