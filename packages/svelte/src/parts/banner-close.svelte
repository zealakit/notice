<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerCloseProps } from "./types.js";

let { children, ...rest }: BannerCloseProps = $props();
</script>

<DismissiblePart kind="Banner" partName="close" {children} {...rest} />
