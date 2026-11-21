<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { AlertTitleProps } from "./types.js";

let { children, ...rest }: AlertTitleProps = $props();
</script>

<DismissiblePart kind="Alert" partName="title" {children} {...rest} />
