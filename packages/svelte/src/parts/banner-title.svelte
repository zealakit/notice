<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerTitleProps } from "./types.js";

let { children, ...rest }: BannerTitleProps = $props();
</script>

<DismissiblePart kind="Banner" partName="title" {children} {...rest} />
