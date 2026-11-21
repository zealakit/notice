import type { VNode, VNodeChild } from "vue";

/** What a toast can contain: text, a vnode, or a function that renders either. */
export type NoticeContent = string | VNode | (() => VNodeChild);

/** Strings render as text, vnodes as they are, functions are called. */
export function renderContent(content: NoticeContent | undefined): VNodeChild {
  return typeof content === "function" ? content() : content;
}
