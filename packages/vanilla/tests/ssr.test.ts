import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const entry = pathToFileURL(
  join(fileURLToPath(new URL("../dist", import.meta.url)), "index.js"),
).href;

test("importing and creating a container-less region touches no DOM", () => {
  const script = `
    if (typeof globalThis.window !== "undefined") throw new Error("DOM present");
    const vanilla = await import(${JSON.stringify(entry)});
    const region = vanilla.createToastRegion({ position: "top-right" });
    const props = region.getRegionProps();
    if (props.attrs.role !== "region") throw new Error("role");
    const alert = vanilla.createAlert({ intent: "error" });
    const banner = vanilla.createBanner({ label: "x" });
    if (alert.getRootProps().attrs.role !== "alert") throw new Error("alert");
    if (banner.getRootProps().attrs.role !== "region") throw new Error("banner");
    region.destroy(); alert.destroy(); banner.destroy();
    vanilla.toast("ignored on the server");
    console.log("ok");
  `;
  const out = execFileSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  assert.equal(out.trim().split("\n").at(-1), "ok");
});
