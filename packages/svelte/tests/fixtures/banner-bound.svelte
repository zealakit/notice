<script lang="ts">
import { Banner } from "../../dist/index.js";

let {
  open: initial = true,
  titled = true,
  ...rest
}: { open?: boolean; titled?: boolean; [key: string]: unknown } = $props();
let open = $state(true);
$effect.pre(() => {
  open = initial;
});

export function setOpen(value: boolean): void {
  open = value;
}
</script>

<Banner.Root bind:open {...rest}>
  {#if titled}<Banner.Title>Big sale</Banner.Title>{/if}
  <Banner.Description>Ends Friday</Banner.Description>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
