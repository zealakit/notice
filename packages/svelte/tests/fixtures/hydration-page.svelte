<script lang="ts">
import { Alert, Banner, ToastRegion } from "../../dist/index.js";

let { store }: { store?: never } = $props();
</script>

<main>
  <h1>App</h1>
  <Alert.Root intent="error" duration={5000}>
    <Alert.Title>Heads up</Alert.Title>
    <Alert.Description>Details</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
  <Banner.Root label="Sale">
    <Banner.Title>Big sale</Banner.Title>
    <Banner.Progress />
  </Banner.Root>
  <ToastRegion {store} label="Alerts" />
</main>
