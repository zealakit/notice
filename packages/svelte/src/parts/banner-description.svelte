<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerDescriptionProps } from "./types.js";

let { children, ...rest }: BannerDescriptionProps = $props();
</script>

<DismissiblePart kind="Banner" partName="description" {children} {...rest} />
