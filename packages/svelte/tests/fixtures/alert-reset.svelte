<script lang="ts">
import { Alert } from "../../dist/index.js";

let intent: "error" | undefined = $state("error");
</script>

<button id="reset" type="button" onclick={() => (intent = undefined)}>Reset</button>
<Alert.Root {intent}>
  <Alert.Title>Heads up</Alert.Title>
</Alert.Root>
