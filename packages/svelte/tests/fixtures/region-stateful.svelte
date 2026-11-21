<script lang="ts">
import { ToastRegion } from "../../dist/index.js";

let { store }: { store: never } = $props();
let position = $state("top-left");
let hotkey = $state<string[] | undefined>();

export function setPosition(value: string): void {
  position = value;
}
export function setHotkey(value: string[]): void {
  hotkey = value;
}
</script>

<ToastRegion {store} {position} {hotkey} />
