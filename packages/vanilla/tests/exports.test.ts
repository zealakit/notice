import assert from "node:assert/strict";
import { test } from "node:test";
import * as vanilla from "../dist/index.js";

test("the public barrel is exactly the documented surface", () => {
  assert.deepEqual(Object.keys(vanilla).sort(), [
    "announce",
    "applyProps",
    "createAlert",
    "createBanner",
    "createToastRegion",
    "createToastStore",
    "getDefaultToastStore",
    "toast",
  ]);
});
