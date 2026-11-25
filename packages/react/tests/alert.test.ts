import assert from "node:assert/strict";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { Alert } from "../dist/index.js";

afterEach(cleanup);

const sleep = (ms: number) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

function alert(props: Record<string, unknown> = {}, ...children: unknown[]) {
  const content = children.length
    ? children
    : [
        h(Alert.Title, { key: "t" }, "Heads up"),
        h(Alert.Description, { key: "d" }, "Check it"),
        h(Alert.Close, { key: "c" }),
      ];
  return render(
    h(
      Alert.Root,
      { "data-testid": "root", ...props } as never,
      ...(content as never[]),
    ),
  );
}
const root = (view: { container: HTMLElement }) =>
  view.container.querySelector("[data-notice-alert]") as HTMLElement | null;

test("role follows intent and politeness", () => {
  const roleOf = (props: Record<string, unknown>) => {
    const view = alert(props);
    const role = root(view)?.getAttribute("role");
    cleanup();
    return role;
  };
  assert.equal(roleOf({ intent: "error" }), "alert");
  assert.equal(roleOf({ intent: "warning" }), "alert");
  assert.equal(roleOf({ intent: "info" }), "status");
  assert.equal(roleOf({}), "status");
  assert.equal(roleOf({ intent: "info", politeness: "assertive" }), "alert");
  assert.equal(roleOf({ intent: "error", politeness: "polite" }), "status");
});

test("labelledby and describedby follow the rendered Title and Description", () => {
  const view = alert();
  const el = root(view) as HTMLElement;
  const title = view.container.querySelector(
    "[data-notice-part=title]",
  ) as HTMLElement;
  const description = view.container.querySelector(
    "[data-notice-part=description]",
  ) as HTMLElement;
  assert.equal(el.getAttribute("aria-labelledby"), title.id);
  assert.equal(el.getAttribute("aria-describedby"), description.id);
  assert.equal(el.hasAttribute("data-dismissible"), true);
  assert.equal(el.getAttribute("data-state"), "open");
});

test("uncontrolled: Close closes with reason close and unmounts after the exit", async () => {
  const changes: [boolean, string][] = [];
  const view = alert({
    onOpenChange: (open: boolean, reason: string) =>
      void changes.push([open, reason]),
  });
  fireEvent.click(
    view.container.querySelector("[data-notice-part=close]") as HTMLElement,
  );
  assert.deepEqual(changes, [[false, "close"]]);
  assert.equal(root(view)?.getAttribute("data-state"), "closed");
  await sleep(60);
  assert.equal(root(view), null);
});

test("defaultOpen: false renders nothing", () => {
  assert.equal(root(alert({ defaultOpen: false })), null);
});

test("controlled: the alert stays until the parent updates `open`", async () => {
  const changes: boolean[] = [];
  const props = {
    open: true,
    onOpenChange: (open: boolean) => void changes.push(open),
  };
  const view = alert(props);
  fireEvent.click(
    view.container.querySelector("[data-notice-part=close]") as HTMLElement,
  );
  assert.deepEqual(changes, [false]);
  assert.notEqual(root(view), null);
  assert.equal(root(view)?.getAttribute("data-state"), "open");

  view.rerender(
    h(Alert.Root, { ...props, open: false } as never, h(Alert.Close)),
  );
  await sleep(60);
  assert.equal(root(view), null);

  view.rerender(
    h(Alert.Root, { ...props, open: true } as never, h(Alert.Close)),
  );
  assert.notEqual(root(view), null);
});

test("an inline onOpenChange does not cause an update loop", () => {
  let renders = 0;
  const Probe = () => {
    renders += 1;
    return h(
      Alert.Root,
      { open: true, onOpenChange: () => {} } as never,
      h(Alert.Title, null, "x"),
    );
  };
  const view = render(h(Probe));
  view.rerender(h(Probe));
  assert.ok(renders < 8, `rendered ${renders} times`);
});

test("forceMount keeps a closed alert in the DOM, hidden", async () => {
  const view = alert({ forceMount: true });
  fireEvent.click(
    view.container.querySelector("[data-notice-part=close]") as HTMLElement,
  );
  await sleep(60);
  const el = root(view);
  assert.notEqual(el, null);
  assert.equal(el?.hasAttribute("hidden"), true);
  assert.equal(el?.getAttribute("data-state"), "closed");
});

test("a timed alert closes with reason timeout", async () => {
  const changes: string[] = [];
  alert({
    duration: 60,
    onOpenChange: (_o: boolean, reason: string) => void changes.push(reason),
  });
  await sleep(200);
  assert.deepEqual(changes, ["timeout"]);
});

test("Progress reflects the timer and hovering pauses it", () => {
  const view = alert(
    { duration: 60_000 },
    h(Alert.Title, null, "t"),
    h(Alert.Progress),
  );
  const progress = () =>
    view.container.querySelector("[data-notice-part=progress]") as HTMLElement;
  assert.equal(progress().getAttribute("data-timer"), "running");
  assert.equal(
    progress().style.getPropertyValue("--notice-duration"),
    "60000ms",
  );
  fireEvent.pointerEnter(root(view) as HTMLElement);
  assert.equal(progress().getAttribute("data-timer"), "paused");
  assert.equal(root(view)?.hasAttribute("data-paused"), true);
  fireEvent.pointerLeave(root(view) as HTMLElement);
  assert.equal(progress().getAttribute("data-timer"), "running");
});

test("Progress reads none without a duration", () => {
  const view = alert({}, h(Alert.Progress));
  assert.equal(
    view.container
      .querySelector("[data-notice-part=progress]")
      ?.getAttribute("data-timer"),
    "none",
  );
});

test("Action never closes by itself", () => {
  let clicks = 0;
  const view = alert(
    {},
    h(
      Alert.Action,
      {
        onClick: () => {
          clicks += 1;
        },
      },
      "Retry",
    ),
  );
  fireEvent.click(
    view.container.querySelector("[data-notice-part=action]") as HTMLElement,
  );
  assert.equal(clicks, 1);
  assert.notEqual(root(view), null);
  assert.equal(root(view)?.getAttribute("data-state"), "open");
});

test("the exit finishes before the alert unmounts", async () => {
  let release!: () => void;
  const view = alert();
  (root(view) as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((r) => (release = () => r(null))),
    },
  ];
  fireEvent.click(
    view.container.querySelector("[data-notice-part=close]") as HTMLElement,
  );
  await sleep(60);
  assert.notEqual(root(view), null);
  release();
  await sleep(30);
  assert.equal(root(view), null);
});

test("asChild, native props and refs reach the root", () => {
  const ref = { current: null as HTMLElement | null };
  const view = render(
    h(
      Alert.Root,
      { asChild: true, ref, className: "k" } as never,
      h("section", { "data-mine": "" }, h(Alert.Title, null, "x")),
    ),
  );
  const section = view.container.querySelector("section") as HTMLElement;
  assert.equal(section.getAttribute("data-notice-alert"), "");
  assert.equal(section.className, "k");
  assert.equal(ref.current, section);
});

test("a part outside Alert.Root throws a clear error", () => {
  const original = console.error;
  console.error = () => {};
  try {
    assert.throws(
      () => render(h(Alert.Title, null, "x")),
      /\[notice-react\] <Alert\.Title> must be rendered inside <Alert\.Root>/,
    );
  } finally {
    console.error = original;
  }
});

test("switching between controlled and uncontrolled warns once", () => {
  const original = console.warn;
  const messages: string[] = [];
  console.warn = (message: string) => void messages.push(String(message));
  try {
    const view = alert({ defaultOpen: true });
    view.rerender(
      h(Alert.Root, { open: true } as never, h(Alert.Title, null, "x")),
    );
    view.rerender(
      h(Alert.Root, { open: true } as never, h(Alert.Title, null, "y")),
    );
    assert.equal(
      messages.filter((m) => m.includes("controlled and uncontrolled")).length,
      1,
    );
  } finally {
    console.warn = original;
  }
});

test("a part whose element is reused by the parent still updates (it subscribes itself)", () => {
  const progress = h(Alert.Progress);
  const view = render(h(Alert.Root, { duration: 60_000 } as never, progress));
  const el = () =>
    view.container.querySelector("[data-notice-part=progress]") as HTMLElement;
  assert.equal(el().getAttribute("data-timer"), "running");
  fireEvent.pointerEnter(root(view) as HTMLElement);
  assert.equal(el().getAttribute("data-timer"), "paused");
});

test("a part whose element is reused by the parent still updates (it subscribes itself)", () => {
  const progress = h(Alert.Progress);
  const view = render(h(Alert.Root, { duration: 60_000 } as never, progress));
  const el = () =>
    view.container.querySelector("[data-notice-part=progress]") as HTMLElement;
  assert.equal(el().getAttribute("data-timer"), "running");
  fireEvent.pointerEnter(root(view) as HTMLElement);
  assert.equal(el().getAttribute("data-timer"), "paused");
});

test("an option set back to undefined returns to its default", () => {
  const tree = (intent: "error" | undefined) =>
    h(Alert.Root, { intent } as never, h(Alert.Title, null, "Heads up"));
  const view = render(tree("error"));
  assert.equal(root(view)?.getAttribute("role"), "alert");

  view.rerender(tree(undefined));

  assert.equal(root(view)?.getAttribute("role"), "status");
});
