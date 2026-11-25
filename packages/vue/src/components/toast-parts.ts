import type { ToastId, ToastRecord } from "@zealakit/notice-core";
import {
  type Component,
  defineComponent,
  h,
  inject,
  type PropType,
  provide,
} from "vue";
import {
  RegionKey,
  type RegionInjection,
  ToastItemKey,
  type ToastItemInjection,
} from "./keys.js";
import { type NoticeContent, renderContent } from "./shared/content.js";
import { renderPart } from "./shared/part.js";

type Tag = string | Component;

function useRegion(part: string): RegionInjection {
  const region = inject(RegionKey, undefined);
  if (!region) {
    throw new Error(
      `[notice-vue] <${part}> must be used inside <ToastRegion>.`,
    );
  }
  return region;
}

function useToastItem(part: string): ToastItemInjection {
  const item = inject(ToastItemKey, undefined);
  if (!item) {
    throw new Error(`[notice-vue] <${part}> must be used inside <ToastRoot>.`);
  }
  return item;
}

const as = (tag: string) => ({
  type: [String, Object] as PropType<Tag>,
  default: tag,
});

/** One toast's root (an `<li>`). Provides the toast to its parts. */
export const ToastRoot = defineComponent({
  name: "NoticeToastRoot",
  inheritAttrs: false,
  props: {
    /** The record to render. Pass this or `id`. */
    toast: Object as PropType<ToastRecord<NoticeContent>>,
    id: String as PropType<ToastId>,
    as: as("li"),
  },
  setup(props, { attrs, slots }) {
    const region = useRegion("ToastRoot");
    const id = (): ToastId => {
      const value = props.toast?.id ?? props.id;
      if (value === undefined) {
        throw new Error("[notice-vue] <ToastRoot> needs a `toast` or an `id`.");
      }
      return value;
    };
    const record = (): ToastRecord<NoticeContent> | undefined =>
      props.toast ??
      (region.state.value.snapshot.toasts.find((t) => t.id === id()) as
        | ToastRecord<NoticeContent>
        | undefined);
    provide(ToastItemKey, {
      get id() {
        return id();
      },
      get toast() {
        return record();
      },
    });
    return () => {
      void region.state.value;
      return renderPart(
        props.as,
        region.controller.getToastProps(id()),
        attrs,
        slots.default?.(),
      );
    };
  },
});

/** Default content applies only without a slot; no content and no slot renders nothing. */
function contentPart(
  name: string,
  field: "title" | "description",
  getter: "getTitleProps" | "getDescriptionProps",
) {
  return defineComponent({
    name: `Notice${name}`,
    inheritAttrs: false,
    props: { as: as("div") },
    setup(props, { attrs, slots }) {
      const region = useRegion(name);
      const item = useToastItem(name);
      return () => {
        void region.state.value;
        const body = slots.default
          ? slots.default()
          : renderContent(item.toast?.[field]);
        if (body === undefined || body === null) {
          return null;
        }
        return renderPart(props.as, region.controller[getter](item.id), attrs, [
          body,
        ] as never);
      };
    },
  });
}

export const ToastTitle = contentPart("ToastTitle", "title", "getTitleProps");
export const ToastDescription = contentPart(
  "ToastDescription",
  "description",
  "getDescriptionProps",
);

export const ToastAction = defineComponent({
  name: "NoticeToastAction",
  inheritAttrs: false,
  props: {
    /** Read to screen readers. Defaults to the record's `action.altText`. */
    altText: String,
    as: as("button"),
  },
  setup(props, { attrs, slots }) {
    const region = useRegion("ToastAction");
    const item = useToastItem("ToastAction");
    return () => {
      void region.state.value;
      const action = item.toast?.action;
      const body = slots.default
        ? slots.default()
        : renderContent(action?.label);
      if (body === undefined || body === null) {
        return null;
      }
      const core = region.controller.getActionProps(item.id, {
        altText: props.altText ?? action?.altText ?? "",
      });
      return renderPart(props.as, core, attrs, [body] as never);
    };
  },
});

export const ToastClose = defineComponent({
  name: "NoticeToastClose",
  inheritAttrs: false,
  props: {
    /** Accessible name. Default "Close notification". */
    label: String,
    as: as("button"),
  },
  setup(props, { attrs, slots }) {
    const region = useRegion("ToastClose");
    const item = useToastItem("ToastClose");
    return () => {
      void region.state.value;
      return renderPart(
        props.as,
        region.controller.getCloseProps(
          item.id,
          props.label === undefined ? {} : { label: props.label },
        ),
        attrs,
        slots.default?.(),
      );
    };
  },
});

export const ToastProgress = defineComponent({
  name: "NoticeToastProgress",
  inheritAttrs: false,
  props: { as: as("div") },
  setup(props, { attrs, slots }) {
    const region = useRegion("ToastProgress");
    const item = useToastItem("ToastProgress");
    return () => {
      void region.state.value;
      return renderPart(
        props.as,
        region.controller.getProgressProps(item.id),
        attrs,
        slots.default?.(),
      );
    };
  },
});

/**
 * The built-in toast: title, description, action and a `×` close button, each
 * only when the record has it. No classes, no styles.
 */
export const DefaultToast = defineComponent({
  name: "NoticeDefaultToast",
  props: {
    toast: {
      type: Object as PropType<ToastRecord<NoticeContent>>,
      required: true,
    },
  },
  setup(props) {
    return () => {
      const { toast } = props;
      return h(ToastRoot, { toast }, () => [
        toast.title !== undefined ? h(ToastTitle) : null,
        toast.description !== undefined ? h(ToastDescription) : null,
        toast.action ? h(ToastAction) : null,
        toast.dismissible ? h(ToastClose, null, () => "×") : null,
      ]);
    };
  },
});
