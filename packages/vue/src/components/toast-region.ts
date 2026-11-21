import {
  createRegionController,
  type ToastPosition,
  type ToastRecord,
  type ToastRegionOptions,
  type ToastStore,
  type SwipeDirection,
  type AnimationSetting,
} from "@zealakit/notice-core";
import {
  type Component,
  defineComponent,
  Fragment,
  h,
  type PropType,
  provide,
  type VNode,
} from "vue";
import { useController } from "../composables/use-controller.js";
import { useExternalState } from "../composables/use-external-state.js";
import { RegionKey } from "./keys.js";
import type { NoticeContent } from "./shared/content.js";
import { renderPart } from "./shared/part.js";
import { DefaultToast } from "./toast-parts.js";

const optional = <T>(type: PropType<T>) => ({ type, default: undefined });

/**
 * The toast landmark: a `<section>` holding an `<ol>`. Mount it once, near the
 * root; `toast()` works from anywhere. It always renders, even when empty.
 *
 * The default slot renders one toast and receives `{ toast, index }`; the
 * region keys the items itself.
 */
export const ToastRegion = defineComponent({
  name: "NoticeToastRegion",
  inheritAttrs: false,
  props: {
    store: Object as PropType<ToastStore<NoticeContent>>,
    label: String,
    hotkey: Array as PropType<string[]>,
    position: String as PropType<ToastPosition>,
    swipeDirection: String as PropType<SwipeDirection>,
    swipeThreshold: Number,
    pauseOnHover: optional(Boolean),
    pauseOnFocus: optional(Boolean),
    pauseWhenHidden: optional(Boolean),
    expanded: optional(Boolean),
    gap: Number,
    animation: [Boolean, Object] as PropType<AnimationSetting>,
    as: {
      type: [String, Object] as PropType<string | Component>,
      default: "section",
    },
    /** Attributes for the inner `<ol>`. */
    listAttrs: Object as PropType<Record<string, unknown>>,
  },
  setup(props, { attrs, slots }) {
    const controller = useController(
      createRegionController,
      () =>
        ({
          store: props.store,
          label: props.label,
          hotkey: props.hotkey,
          position: props.position,
          swipeDirection: props.swipeDirection,
          swipeThreshold: props.swipeThreshold,
          pauseOnHover: props.pauseOnHover,
          pauseOnFocus: props.pauseOnFocus,
          pauseWhenHidden: props.pauseWhenHidden,
          expanded: props.expanded,
          gap: props.gap,
          animation: props.animation,
        }) as ToastRegionOptions,
    );
    const state = useExternalState(controller.subscribe, controller.getState);
    provide(RegionKey, { controller, state });

    return () => {
      const items = (
        state.value.snapshot.toasts as readonly ToastRecord<NoticeContent>[]
      ).map(
        (toast, index): VNode =>
          h(
            Fragment,
            { key: toast.id },
            slots.default
              ? slots.default({ toast, index })
              : [h(DefaultToast, { toast })],
          ),
      );
      return renderPart(props.as, controller.getRegionProps(), attrs, [
        renderPart(
          "ol",
          controller.getListProps(),
          props.listAttrs ?? {},
          items,
        ),
      ]);
    };
  },
});
