<script lang="ts">
import type { ToastRecord } from "@zealakit/notice-core";
import ToastAction from "./toast-action.svelte";
import ToastClose from "./toast-close.svelte";
import ToastDescription from "./toast-description.svelte";
import ToastRoot from "./toast-root.svelte";
import ToastTitle from "./toast-title.svelte";
import type { NoticeContent } from "./types.js";

let { toast }: { toast: ToastRecord<NoticeContent> } = $props();
</script>

<ToastRoot {toast}>
  {#if toast.title !== undefined}<ToastTitle />{/if}
  {#if toast.description !== undefined}<ToastDescription />{/if}
  {#if toast.action}<ToastAction />{/if}
  {#if toast.dismissible}<ToastClose>×</ToastClose>{/if}
</ToastRoot>
