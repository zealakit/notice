<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertActionProps } from "./types.js";

let { children, ...rest }: AlertActionProps = $props();
</script>

<DismissiblePart kind="Alert" partName="action" {children} {...rest} />
