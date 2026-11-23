declare module "*.svelte" {
  import type { Component } from "svelte";
  // oxlint-disable-next-line typescript/no-explicit-any -- test fixtures take arbitrary props
  const component: Component<any, any, any>;
  export default component;
}
