import type { NoticePoliteness } from "../types/intent.js";
import { isBrowser } from "../utils/dom.js";
import { getGlobalState } from "../utils/global-state.js";

export type AnnounceOptions = {
  /** Default "polite". */
  politeness?: NoticePoliteness;
};

type Channel = {
  element: HTMLElement | undefined;
  queue: string[];
  write: ReturnType<typeof setTimeout> | undefined;
  clear: ReturnType<typeof setTimeout> | undefined;
};

/** Wait before writing, so an identical repeat is re-read and bursts merge. */
const WRITE_DELAY = 100;
/** Stale text must not linger for a screen reader's virtual cursor. */
const CLEAR_DELAY = 7000;

const VISUALLY_HIDDEN =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";

const newChannel = (): Channel => ({
  element: undefined,
  queue: [],
  write: undefined,
  clear: undefined,
});

/** The only structural style Notice ships: two permanent, hidden live regions. */
function nodeFor(channel: Channel, politeness: NoticePoliteness): HTMLElement {
  if (!channel.element?.isConnected) {
    const element = document.createElement("div");
    element.setAttribute("aria-live", politeness);
    element.setAttribute("aria-atomic", "true");
    element.setAttribute("role", politeness === "polite" ? "status" : "alert");
    element.setAttribute("data-notice-announcer", politeness);
    element.setAttribute("style", VISUALLY_HIDDEN);
    document.body.append(element);
    channel.element = element;
  }
  return channel.element;
}

/**
 * Send `message` to screen readers without rendering anything visible. Calls
 * within 100 ms merge into one announcement; the same message twice is read
 * twice. A no-op on the server.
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
  const element = nodeFor(channel, politeness);
  channel.queue.push(message);
  if (channel.write === undefined) {
    element.textContent = "";
    channel.write = setTimeout(() => {
      channel.write = undefined;
      element.textContent = channel.queue.join(". ");
      channel.queue = [];
      clearTimeout(channel.clear);
      channel.clear = setTimeout(() => {
        element.textContent = "";
      }, CLEAR_DELAY);
    }, WRITE_DELAY);
  }
}
