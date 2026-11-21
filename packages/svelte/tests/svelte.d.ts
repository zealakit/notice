declare module "*.svelte" {
  import type { Component } from "svelte";
  // biome-ignore lint/suspicious/noExplicitAny: test fixtures take arbitrary props
  const component: Component<any, any, any>;
  export default component;
}
