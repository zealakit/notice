import { announce as engineAnnounce } from "@zealakit/ui-engine";
import type { NoticePoliteness } from "../types/intent.js";
import { isBrowser } from "../utils/dom.js";
import { getGlobalState } from "../utils/global-state.js";

export type AnnounceOptions = {
  /** Default "polite". */
  politeness?: NoticePoliteness;
};

type Channel = {
  queue: string[];
  write: ReturnType<typeof setTimeout> | undefined;
};

/** Merge bursts into one announcement, as Notice always did. */
const WRITE_DELAY = 100;

const newChannel = (): Channel => ({ queue: [], write: undefined });

/**
 * Send `message` to screen readers without rendering anything visible.
 *
 * The engine owns the page-wide live regions (created lazily, shared by every
 * engine copy, cleared after 7 s). Notice keeps its 100 ms merge window so a
 * burst of toasts is announced once; the same message written twice is still
 * read twice because the engine clears and rewrites on the next frame.
 *
 * A no-op on the server.
 */
export function announce(message: string, options: AnnounceOptions = {}): void {
  if (!isBrowser()) {
    return;
  }

  const politeness = options.politeness ?? "polite";
  const channel = getGlobalState("announcer", () => ({
    polite: newChannel(),
    assertive: newChannel(),
  }))[politeness];

  channel.queue.push(message);
  if (channel.write !== undefined) {
    return;
  }

  channel.write = setTimeout(() => {
    channel.write = undefined;
    const text = channel.queue.join(". ");
    channel.queue = [];
    engineAnnounce(text, { politeness });
  }, WRITE_DELAY);
}
