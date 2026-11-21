import assert from "node:assert/strict";
import { test } from "node:test";
import * as svelte from "../dist/index.js";

test("the public barrel is exactly the documented surface", () => {
  assert.deepEqual(Object.keys(svelte).sort(), [
    "Alert",
    "AlertAction",
    "AlertClose",
    "AlertDescription",
    "AlertProgress",
    "AlertRoot",
    "AlertTitle",
    "Banner",
    "BannerAction",
    "BannerClose",
    "BannerDescription",
    "BannerProgress",
    "BannerRoot",
    "BannerTitle",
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
  const parts = ["Action", "Close", "Description", "Progress", "Root", "Title"];
  assert.deepEqual(Object.keys(svelte.Toast).sort(), parts);
  assert.deepEqual(Object.keys(svelte.Alert).sort(), parts);
  assert.deepEqual(Object.keys(svelte.Banner).sort(), parts);
  assert.equal(svelte.Alert.Root, svelte.AlertRoot);
});
