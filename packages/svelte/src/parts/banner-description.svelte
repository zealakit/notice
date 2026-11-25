<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerDescriptionProps } from "./types.js";

let props: BannerDescriptionProps = $props();
</script>

<DismissiblePart kind="Banner" partName="description" {...props} />
