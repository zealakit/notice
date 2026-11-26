import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { flushSync, hydrate, tick, unmount } from "svelte";
import Page from "./fixtures/hydration-page.svelte";

/**
 * `[NQ11]` Svelte hydration: server render, hydrate, no warnings, and the ids and
 * ARIA the client shows are the ones the server sent.
 */

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const loader = pathToFileURL(
  join(packageRoot, "tests", "hydration-loader.ts"),
).href;
const fixture = pathToFileURL(
  join(packageRoot, "tests", "fixtures", "hydration-page.svelte"),
).href;

function serverHtml(): string {
  const script = `
    const { render } = await import("svelte/server");
    const page = (await import(${JSON.stringify(fixture)})).default;
    process.stdout.write(JSON.stringify(render(page, { props: {} }).body));
  `;
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        "--strip-types",
        "--import",
        loader,
        "--input-type=module",
        "--eval",
        script,
      ],
      { cwd: packageRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ),
  );
}

/** Every element with all of its attributes, and the text: the whole visible markup. */
function snapshot(root: ParentNode & Node): string {
  const elements = [...root.querySelectorAll("*")].map((element) => {
    const attrs = [...element.attributes]
      // The countdown in `style` runs on the client; only its remaining time may move.
      .map((attribute) =>
        attribute.name === "style"
          ? `style=${attribute.value.replace(/--notice-remaining:\s*\d+ms/, "").replace(/[;\s]+$/, "")}`
          : `${attribute.name}=${attribute.value}`,
      )
      .sort();
    return `${element.tagName}:${attrs.join(",")}`;
  });
  return `${elements.join("|")}#${root.textContent?.replace(/\s+/g, "")}`;
}

/**
 * Q3 (accepted): the Alert root gains exactly `aria-labelledby` and
 * `aria-describedby` after mount. Take them off again and nothing else may differ.
 */
function assertOnlyAssociationsAdded(
  container: ParentNode & Node,
  server: string,
): void {
  const alert = container.querySelector("[data-notice-alert]");
  assert.ok(alert, "the Alert root is there");
  for (const [attribute, part] of [
    ["aria-labelledby", "title"],
    ["aria-describedby", "description"],
  ] as const) {
    const target = container.querySelector(
      `[data-notice-alert] [data-notice-part="${part}"]`,
    );
    assert.ok(target?.id, `the ${part} has an id`);
    assert.equal(
      alert.getAttribute(attribute),
      target.id,
      `${attribute} is added after mount`,
    );
    alert.removeAttribute(attribute);
  }
  // Q14 (accepted): `data-dismissible` appears after mount, when the Close part registers.
  assert.equal(
    alert.getAttribute("data-dismissible"),
    "",
    "data-dismissible is added after mount",
  );
  alert.removeAttribute("data-dismissible");
  assert.equal(snapshot(container), server, "nothing else changed after mount");
}

test("[NQ11] Svelte: an Alert gains only its associations and data-dismissible after mount, with no hydration warning", async () => {
  const target = document.createElement("div");
  target.innerHTML = serverHtml();
  document.body.append(target);
  const server = snapshot(target);
  const rootBefore = target.querySelector("[data-notice-alert]");
  assert.equal(
    rootBefore?.getAttribute("aria-labelledby"),
    null,
    "server root has no association",
  );

  const messages: string[] = [];
  const { warn, error } = console;
  console.warn = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  console.error = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  let app: ReturnType<typeof hydrate> | undefined;
  try {
    app = hydrate(Page, { target, props: {} });
    flushSync();
    await tick();
    flushSync();
  } finally {
    console.warn = warn;
    console.error = error;
  }

  assert.deepEqual(messages, [], "no hydration warnings");
  // Q14 (accepted): the Banner swaps its `aria-label` for its title's id.
  const banner = target.querySelector("[data-notice-banner]");
  const bannerTitle = banner?.querySelector('[data-notice-part="title"]');
  assert.ok(banner && bannerTitle?.id, "the Banner and its title are there");
  assert.equal(banner.getAttribute("aria-labelledby"), bannerTitle.id);
  assert.equal(banner.getAttribute("aria-label"), null);
  banner.removeAttribute("aria-labelledby");
  banner.setAttribute("aria-label", "Sale");
  assertOnlyAssociationsAdded(target, server);
  void unmount(app);
  target.remove();
});
