<script lang="ts">
import { Alert } from "../../dist/index.js";

let { children: _children, ...rest }: { [key: string]: unknown } = $props();
</script>

<Alert.Root {...rest}>
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Description>Check it</Alert.Description>
  <Alert.Progress />
  <Alert.Close>×</Alert.Close>
</Alert.Root>
