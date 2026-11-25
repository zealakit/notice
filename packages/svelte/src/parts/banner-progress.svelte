<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerProgressProps } from "./types.js";

let props: BannerProgressProps = $props();
</script>

<DismissiblePart kind="Banner" partName="progress" {...props} />
