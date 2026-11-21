import {
  getCurrentScope,
  onBeforeMount,
  onMounted,
  onScopeDispose,
  type ShallowRef,
  shallowRef,
} from "vue";

/**
 * Mirror an external store into a `shallowRef`. The initial value is the
 * server state, so server rendering and hydration agree. On the client it
 * subscribes before mount (never during SSR) and syncs once after mount,
 * because Core connects when the element ref attaches, which can happen before
 * `onMounted` runs.
 */
export function useExternalState<T>(
  subscribe: (listener: () => void) => () => void,
  getState: () => T,
  getServerState: () => T = getState,
): ShallowRef<T> {
  const state = shallowRef(getServerState()) as ShallowRef<T>;
  let unsubscribe: (() => void) | undefined;
  const sync = (): void => {
    state.value = getState();
  };

  onBeforeMount(() => {
    unsubscribe = subscribe(sync);
  });
  onMounted(sync);
  if (getCurrentScope()) {
    onScopeDispose(() => unsubscribe?.());
  }
  return state;
}
