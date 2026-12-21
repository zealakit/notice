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

type AnnouncerState = { polite: Channel; assertive: Channel };

const isChannel = (value: unknown): value is Channel => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const channel = value as Partial<Channel>;
  return (
    Array.isArray(channel.queue) &&
    (channel.write === undefined ||
      typeof channel.write === "number" ||
      (typeof channel.write === "object" && channel.write !== null))
  );
};

/** S3-style guard for the page-global merge queue (X5). */
const isAnnouncerState = (value: AnnouncerState): boolean =>
  isChannel(value.polite) && isChannel(value.assertive);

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
  if (!isBrowser() || !message) {
    return;
  }

  const politeness: NoticePoliteness =
    options.politeness === "assertive" ? "assertive" : "polite";
  const channel = getGlobalState<AnnouncerState>(
    "announcer",
    () => ({ polite: newChannel(), assertive: newChannel() }),
    isAnnouncerState,
  )[politeness];

  if (channel.queue.push(message) > 50) {
    channel.queue.shift();
  }
  if (channel.write !== undefined) {
    return;
  }

  channel.write = setTimeout(() => {
    channel.write = undefined;
    const text = channel.queue.join(". ").slice(0, 4096);
    channel.queue = [];
    engineAnnounce(text, { politeness });
  }, WRITE_DELAY);
}
