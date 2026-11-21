<script lang="ts">
import { useToasts } from "../../dist/index.js";

let { store }: { store?: never } = $props();
const toasts = useToasts(store);
</script>

<p>{toasts.current.toasts.length}/{toasts.current.queued}</p>
