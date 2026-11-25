<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerTitleProps } from "./types.js";

let props: BannerTitleProps = $props();
</script>

<DismissiblePart kind="Banner" partName="title" {...props} />
