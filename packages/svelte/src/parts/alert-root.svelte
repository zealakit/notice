<script lang="ts">
import DismissibleRoot from "./dismissible-root.svelte";
import type { AlertRootProps } from "./types.js";

let { open = $bindable(), ...rest }: AlertRootProps = $props();
</script>

<DismissibleRoot kind="alert" bind:open {...rest} />
