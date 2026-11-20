import { createApp, h } from "vue";

createApp({
  render: () =>
    h("main", [
      h("h1", "@zealakit/notice-vue"),
      h("p", "Example content arrives in plan 08."),
    ]),
}).mount("#app");
