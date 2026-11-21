import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { defineComponent, h } from "vue";
import {
  createToastStore,
  getDefaultToastStore,
  toast,
  useToasts,
} from "../dist/index.js";
import { cleanup, mountAttached, settle } from "./support/mount.ts";

afterEach(() => {
  cleanup();
  getDefaultToastStore().clear();
});

const Count = defineComponent({
  props: { store: Object },
  setup(props) {
    const snapshot = useToasts(props.store as never);
    return () =>
      h("p", `${snapshot.value.toasts.length}/${snapshot.value.queued}`);
  },
});

test("updates when toast() is called, with no provider", async () => {
  const wrapper = mountAttached(Count);
  assert.equal(wrapper.text(), "0/0");
  toast("hello");
  await settle();
  assert.equal(wrapper.text(), "1/0");
  getDefaultToastStore().clear();
  await settle();
  assert.equal(wrapper.text(), "0/0");
});

test("it can read an explicit store", async () => {
  const store = createToastStore<never>({ limit: 1 });
  const wrapper = mountAttached(Count, { props: { store } });
  store.add({});
  store.add({});
  await settle();
  assert.equal(wrapper.text(), "1/1");
});

test("it stops listening when the component unmounts", async () => {
  const store = createToastStore<never>();
  const wrapper = mountAttached(Count, { props: { store } });
  wrapper.unmount();
  store.add({});
  await settle();
  assert.equal(store.getSnapshot().toasts.length, 1);
});
