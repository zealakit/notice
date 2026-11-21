import assert from "node:assert/strict";
import { test } from "node:test";
import * as react from "../dist/index.js";

test("the public barrel is exactly the documented surface (Alert and Banner come in 05-2)", () => {
  assert.deepEqual(Object.keys(react).sort(), [
    "DefaultToast",
    "Toast",
    "ToastAction",
    "ToastClose",
    "ToastDescription",
    "ToastProgress",
    "ToastRegion",
    "ToastRoot",
    "ToastTitle",
    "announce",
    "createToastStore",
    "getDefaultToastStore",
    "toast",
    "useToasts",
  ]);
  assert.deepEqual(Object.keys(react.Toast).sort(), [
    "Action",
    "Close",
    "Description",
    "Progress",
    "Root",
    "Title",
  ]);
});
