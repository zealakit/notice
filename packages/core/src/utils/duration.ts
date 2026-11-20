/** Throw unless `value` is a positive number of milliseconds or `Infinity`. */
export function assertDuration(value: unknown): asserts value is number {
  if (
    typeof value !== "number" ||
    !(
      value === Number.POSITIVE_INFINITY ||
      (Number.isFinite(value) && value > 0)
    )
  ) {
    throw new RangeError("[notice-core] duration must be > 0 ms or Infinity.");
  }
}
