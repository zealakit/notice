<script lang="ts">
import DismissibleRoot from "./dismissible-root.svelte";
import type { BannerRootProps } from "./types.js";

let { open = $bindable(), ...rest }: BannerRootProps = $props();
</script>

<DismissibleRoot kind="banner" bind:open {...rest} />
