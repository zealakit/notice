import type { ElementProps } from "@zealakit/notice-core";
import { type Component, h, type VNodeArrayChildren } from "vue";
import { useElementRef } from "../../composables/use-element-ref.js";
import { mergeVueProps } from "../../normalize-props.js";

/**
 * Render one part: Core's props merged with the consumer's attrs, on the
 * default tag or on a component passed through `as`.
 */
export function renderPart(
  as: string | Component,
  core: ElementProps,
  attrs: Record<string, unknown>,
  children?: VNodeArrayChildren | null,
) {
  const [props, coreRef] = mergeVueProps(core, attrs);
  if (coreRef) {
    props.ref = useElementRef(coreRef);
  }
  return h(as as never, props, children as never);
}
