import {
  type AnimationSetting,
  createDismissibleController,
  type DismissibleChangeReason,
  type DismissibleController,
  type DismissibleOptions,
  type NoticeIntent,
  type NoticePoliteness,
  warnOnce,
} from "@zealakit/notice";
import {
  type Component,
  defineComponent,
  inject,
  type PropType,
  provide,
  useId,
  watch,
} from "vue";
import { useController } from "../composables/use-controller.js";
import { useExternalState } from "../composables/use-external-state.js";
import { DismissibleKey, type DismissibleInjection } from "./keys.js";
import { renderPart } from "./shared/part.js";

type Tag = string | Component;
const as = (tag: string) => ({
  type: [String, Object] as PropType<Tag>,
  default: tag,
});

/** Alert and Banner share one implementation; only `kind` and the names differ. */
export function createDismissibleParts(kind: "alert" | "banner") {
  const name = kind === "alert" ? "Alert" : "Banner";

  function useDismissible(part: string): DismissibleInjection {
    const injected = inject(DismissibleKey, undefined);
    if (!injected) {
      throw new Error(
        `[notice-vue] <${name}${part}> must be used inside <${name}Root>.`,
      );
    }
    return injected;
  }

  const Root = defineComponent({
    name: `Notice${name}Root`,
    inheritAttrs: false,
    props: {
      /** Controlled visibility, for `v-model:open`. */
      open: { type: Boolean, default: undefined },
      /** Initial visibility when uncontrolled. Default true. */
      defaultOpen: { type: Boolean, default: true },
      intent: String as PropType<NoticeIntent>,
      politeness: String as PropType<NoticePoliteness>,
      /** Auto-close after this many milliseconds. Default: never. */
      duration: Number,
      pauseOnHover: { type: Boolean, default: undefined },
      pauseOnFocus: { type: Boolean, default: undefined },
      pauseWhenHidden: { type: Boolean, default: undefined },
      animation: [Boolean, Object] as PropType<AnimationSetting>,
      /** Keep the root mounted (with `hidden`) while closed. Default false. */
      forceMount: Boolean,
      as: as("div"),
      /** Banner only: announce when it opens after mount. Default true. */
      announce: { type: Boolean, default: true },
      /** Banner only: accessible name used until a Title renders. */
      label: String,
    },
    emits: {
      "update:open": (_open: boolean) => true,
      openChange: (_open: boolean, _reason: DismissibleChangeReason) => true,
    },
    setup(props, { attrs, slots, emit }) {
      const generated = useId();
      const wasControlled = props.open !== undefined;
      const onOpenChange = (open: boolean, reason: DismissibleChangeReason) => {
        emit("update:open", open);
        emit("openChange", open, reason);
      };
      const controller: DismissibleController = useController(
        (options: DismissibleOptions) => createDismissibleController(options),
        () =>
          ({
            kind,
            open: props.open,
            defaultOpen: props.defaultOpen,
            onOpenChange,
            intent: props.intent,
            politeness: props.politeness,
            duration: props.duration,
            pauseOnHover: props.pauseOnHover,
            pauseOnFocus: props.pauseOnFocus,
            pauseWhenHidden: props.pauseWhenHidden,
            announce: kind === "banner" ? props.announce : undefined,
            label: kind === "banner" ? props.label : undefined,
            animation: props.animation,
            id: (attrs.id as string | undefined) ?? generated,
          }) as DismissibleOptions,
      );
      const state = useExternalState(controller.subscribe, controller.getState);
      provide(DismissibleKey, { controller, state });

      watch(
        () => props.open !== undefined,
        (controlled) => {
          if (controlled !== wasControlled) {
            warnOnce(
              `${kind}-controlled-switch`,
              `${name}Root changed between controlled and uncontrolled. Pick one for the component's lifetime.`,
            );
          }
        },
      );

      return () => {
        const { present, open, paused } = state.value;
        if (!present && !props.forceMount) {
          return null;
        }
        return renderPart(
          props.as,
          controller.getRootProps(),
          attrs,
          slots.default?.({ open, paused }),
        );
      };
    },
  });

  function part(
    partName: string,
    tag: string,
    getter: (
      c: DismissibleController,
      label?: string,
    ) => ReturnType<DismissibleController["getRootProps"]>,
  ) {
    return defineComponent({
      name: `Notice${name}${partName}`,
      inheritAttrs: false,
      props: { as: as(tag), label: String },
      setup(props, { attrs, slots }) {
        const { controller, state } = useDismissible(partName);
        return () => {
          void state.value;
          return renderPart(
            props.as,
            getter(controller, props.label),
            attrs,
            slots.default?.(),
          );
        };
      },
    });
  }

  return {
    Root,
    Title: part("Title", "div", (c) => c.getTitleProps()),
    Description: part("Description", "div", (c) => c.getDescriptionProps()),
    /** Never closes by itself (unlike `ToastAction`): add your own `@click`. */
    Action: part("Action", "button", (c) => c.getActionProps()),
    Close: part("Close", "button", (c, label) =>
      c.getCloseProps(label === undefined ? {} : { label: label }),
    ),
    Progress: part("Progress", "div", (c) => c.getProgressProps()),
  } as const;
}
