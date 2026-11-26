import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { AnimationTiming } from "@zealakit/ui-engine/presence";
import type {
  AnimationConfig,
  AnimationEasing,
  AnimationTimingFunction,
  ResolvedAnimationConfig,
} from "../dist/index.js";

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

/** The declarations notice kept before E37, copied as they were. */
type OldTimingFunction = "ease-in-out" | "linear";
type OldEasing =
  | OldTimingFunction
  | "ease"
  | "ease-in"
  | "ease-out"
  | (string & {});
type OldConfig = {
  enabled?: boolean;
  duration?: number;
  delay?: number;
  easing?: OldEasing;
};
type OldResolved = {
  enabled: boolean;
  duration: number;
  delay: number;
  easing: OldEasing;
};

const same: [
  Equal<AnimationTimingFunction, OldTimingFunction>,
  Equal<AnimationEasing, OldEasing>,
  Equal<AnimationConfig, OldConfig>,
  Equal<ResolvedAnimationConfig, OldResolved>,
  AnimationConfig extends AnimationTiming ? true : false,
] = [true, true, true, true, true];

test("[E37] notice's animation types keep their shape", () => {
  assert.deepEqual(same, [true, true, true, true, true]);
});

test("[E37] notice imports the timing types from the engine", () => {
  const declaration = readFileSync(
    new URL("../dist/types/animation.d.ts", import.meta.url),
    "utf8",
  );
  assert.match(declaration, /@zealakit\/ui-engine\/presence/);
});
