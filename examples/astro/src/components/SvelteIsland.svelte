<script lang="ts">
import { Alert, toast } from "@zealakit/notice-svelte";
</script>

<section class="demo" aria-labelledby="h-svelte">
  <h2 id="h-svelte">Svelte island</h2>
  <p>No region here: this island only calls toast().</p>
  <Alert.Root intent="error">
    <Alert.Title>Svelte Alert (server-rendered)</Alert.Title>
    <Alert.Description>Part of the Astro HTML, hydrated by Svelte.</Alert.Description>
  </Alert.Root>
  <div class="row">
    <button type="button" onclick={() => toast.warning("Hello from Svelte")}>toast() from Svelte</button>
  </div>
</section>
