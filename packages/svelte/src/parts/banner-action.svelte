<script lang="ts">
import DismissiblePart from "./dismissible-part.svelte";
import type { BannerActionProps } from "./types.js";

let props: BannerActionProps = $props();
</script>

<DismissiblePart kind="Banner" partName="action" {...props} />
