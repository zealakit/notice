<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerProgressProps } from "./types.js";

let { children, ...rest }: BannerProgressProps = $props();
</script>

<DismissiblePart kind="Banner" partName="progress" {children} {...rest} />
