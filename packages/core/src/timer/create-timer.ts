export type Timer = {
  /** (Re)start from the full duration. */
  start(duration: number): void;
  /** Keep the remaining time. No-op unless running. */
  pause(): void;
  /** Continue from the remaining time. No-op unless paused. */
  resume(): void;
  /** Clear it; remaining returns to the full duration. */
  stop(): void;
  /** Milliseconds left, live while running. Never below 0. */
  readonly remaining: number;
  readonly running: boolean;
};

const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * A pausable countdown built on `setTimeout` and `Date.now()` deltas.
 * `Infinity` never schedules anything (it stays idle with `Infinity` left).
 * Internal to Core.
 */
export function createTimer(onElapsed: () => void): Timer {
  let state: TimerState = "idle";
  let duration = Number.POSITIVE_INFINITY;
  let left = duration;
  let startedAt = 0;
  let handle: ReturnType<typeof setTimeout> | undefined;

  function clear(): void {
    clearTimeout(handle);
    handle = undefined;
  }

  type TimerState = "idle" | "running" | "paused";

  function schedule(): void {
    if (left === Number.POSITIVE_INFINITY) {
      state = "idle";
      return;
    }
    state = "running";
    startedAt = Date.now();
    const delay = Math.min(left, MAX_TIMEOUT_MS);
    handle = setTimeout(() => {
      handle = undefined;
      if (delay < left) {
        const elapsed = Math.max(delay, Math.max(0, Date.now() - startedAt));
        left = Math.max(0, left - elapsed);
        if (left > 0) {
          schedule();
          return;
        }
      }
      state = "idle";
      left = 0;
      onElapsed();
    }, delay);
  }

  return {
    start(next) {
      clear();
      duration = next;
      left = next;
      schedule();
    },
    pause() {
      if (state === "running") {
        left = Math.max(0, left - (Date.now() - startedAt));
        clear();
        state = "paused";
      }
    },
    resume() {
      if (state === "paused") {
        schedule();
      }
    },
    stop() {
      clear();
      state = "idle";
      left = duration;
    },
    get remaining() {
      return state === "running"
        ? Math.max(0, left - (Date.now() - startedAt))
        : left;
    },
    get running() {
      return state === "running";
    },
  };
}
