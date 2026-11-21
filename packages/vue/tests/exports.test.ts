import assert from "node:assert/strict";
import { test } from "node:test";
import * as vue from "../dist/index.js";

test("the public barrel is exactly the documented surface", () => {
  assert.deepEqual(Object.keys(vue).sort(), [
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
    "useAnnounce",
    "useToasts",
  ]);
  const parts = ["Action", "Close", "Description", "Progress", "Root", "Title"];
  assert.deepEqual(Object.keys(vue.Toast).sort(), parts);
  assert.deepEqual(Object.keys(vue.Alert).sort(), parts);
  assert.deepEqual(Object.keys(vue.Banner).sort(), parts);
});

test("component names are multi-word", () => {
  for (const [key, value] of Object.entries(vue)) {
    const name = (value as { name?: string }).name;
    if (
      /^(Toast|Alert|Banner)\w+$/.test(key) &&
      typeof value === "object" &&
      name
    ) {
      assert.match(name, /^Notice[A-Z]/);
    }
  }
});
