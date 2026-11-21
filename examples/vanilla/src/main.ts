import {
  announce,
  applyProps,
  createAlert,
  createBanner,
  createToastRegion,
  createToastStore,
  getDefaultToastStore,
  type NoticeIntent,
  type SwipeDirection,
  type ToastPosition,
  toast,
} from "@zealakit/notice-vanilla";
import "./styles.css";

const $ = <T extends HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
};
const on = (selector: string, handler: () => void) =>
  $(selector).addEventListener("click", handler);
const fakeRequest = (ok: boolean) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(
      () => (ok ? resolve("saved") : reject(new Error("offline"))),
      1500,
    ),
  );

// ── Main region: managed mode (the controller builds the markup) ─────────────
const region = createToastRegion({
  container: $("#toast-root"),
  position: "bottom-right",
  swipeDirection: "right",
});
const mainSection = $("#toast-root").querySelector("section") as HTMLElement;
mainSection.dataset.cssMotion = "";

// 1. Intents
for (const button of document.querySelectorAll<HTMLElement>(
  "[data-intent-button]",
)) {
  button.addEventListener("click", () => {
    const intent = button.dataset.intentButton as NoticeIntent | "";
    const message = intent ? `A ${intent} toast` : "A plain toast";
    if (intent === "" || intent === "neutral")
      toast(message, { description: "Neutral by default." });
    else
      toast[intent](message, {
        description: "Pick an intent for color and politeness.",
      });
  });
}

// 2. Promise
on("#promise-run", () => {
  const ok = $<HTMLInputElement>("#promise-ok").checked;
  const { result } = toast.promise(fakeRequest(ok), {
    loading: "Saving…",
    success: (value) => `Changes ${value}`,
    error: (error) => `Could not save: ${(error as Error).message}`,
  });
  result.catch(() => {});
});

// 3. Update and dismiss
let persistentId: string | undefined;
on("#persist-create", () => {
  persistentId = toast.loading("Working…", {
    duration: Number.POSITIVE_INFINITY,
  });
});
on("#persist-update", () => {
  if (persistentId)
    toast.update(persistentId, {
      title: "All done",
      intent: "success",
      duration: 4000,
    });
});
on("#persist-dismiss", () => toast.dismiss(persistentId));
on("#dismiss-all", () => toast.dismiss());

// 4. Action
on("#action-undo", () => {
  toast("Message archived", {
    action: {
      label: "Undo",
      altText: "Undo archive",
      onClick: () => toast.info("Message restored"),
    },
  });
});
on("#action-keep", () => {
  toast.error("Sync failed", {
    duration: Number.POSITIVE_INFINITY,
    action: {
      label: "Retry",
      altText: "Retry the sync",
      onClick: (event) => {
        event.preventDefault(); // keep this toast open
        toast.info("Retrying…");
      },
    },
  });
});

// 5. Limits
const applyLimits = () =>
  getDefaultToastStore().configure({
    limit: Number($<HTMLSelectElement>("#limit").value),
    overflow: $<HTMLSelectElement>("#overflow").value as
      | "queue"
      | "dismiss-oldest",
  });
$("#limit").addEventListener("change", applyLimits);
$("#overflow").addEventListener("change", applyLimits);
on("#limit-burst", () => {
  for (let i = 1; i <= 6; i += 1) toast(`Toast ${i} of 6`);
});

// 6. Scoped store: prop-getter mode, the consumer owns the DOM
const widgetStore = createToastStore<string>({ limit: 2, duration: 3000 });
const widget = createToastRegion({
  store: widgetStore as never,
  position: "bottom-left",
});
const widgetSection = $("#widget-region");
widgetSection.dataset.widget = "";
applyProps(widgetSection, widget.getRegionProps());
applyProps($("#widget-list"), widget.getListProps());
const widgetItems = new Map<string, HTMLElement>();
const renderWidget = () => {
  const toasts = widget.getToasts();
  for (const [id, element] of widgetItems) {
    if (!toasts.some((item) => item.id === id)) {
      element.remove();
      widgetItems.delete(id);
    }
  }
  for (const item of toasts) {
    let element = widgetItems.get(item.id);
    if (!element) {
      element = document.createElement("li");
      const title = document.createElement("div");
      element.append(title);
      $("#widget-list").append(element);
      widgetItems.set(item.id, element);
      applyProps(title, widget.getTitleProps(item.id));
    }
    (element.firstElementChild as HTMLElement).textContent = String(
      item.title ?? "",
    );
    applyProps(element, widget.getToastProps(item.id));
  }
};
widget.subscribe(renderWidget);
let widgetCount = 0;
on("#widget-toast", () => {
  widgetCount += 1;
  widgetStore.add({ title: `Widget toast ${widgetCount}` });
});

// 7. Alert (bind mode on static markup)
const bindAlert = (id: string, options: Parameters<typeof createAlert>[0]) => {
  const root = $(id);
  return createAlert({
    ...options,
    elements: {
      root,
      title: root.querySelector("strong") as HTMLElement,
      description: root.querySelector("p") as HTMLElement,
      close: root.querySelector("button") as HTMLElement,
      progress: root.querySelector("[id$=progress]") as HTMLElement | undefined,
    },
  });
};
const alerts = [
  bindAlert("#alert-info", { intent: "info" }),
  bindAlert("#alert-error", { intent: "error" }),
  bindAlert("#alert-timed", { intent: "warning", duration: 8000 }),
];
on("#alert-reset", () => {
  for (const alert of alerts) alert.open();
});

// 8. Banner (controlled by a checkbox)
const bannerCheckbox = $<HTMLInputElement>("#banner-open");
const bannerRoot = $("#banner");
const banner = createBanner({
  label: "Announcements",
  open: bannerCheckbox.checked,
  onOpenChange: (open) => {
    bannerCheckbox.checked = open;
    banner.setOptions({ open });
  },
  elements: {
    root: bannerRoot,
    title: bannerRoot.querySelector("strong") as HTMLElement,
    close: bannerRoot.querySelector("[data-banner-close]") as HTMLElement,
  },
  closeLabel: "Dismiss announcement",
});
bannerCheckbox.addEventListener("change", () =>
  banner.setOptions({ open: bannerCheckbox.checked }),
);
on("#banner-reopen", () => banner.open());

// 9. Announce
const speak = (politeness: "polite" | "assertive") => {
  const message = $<HTMLInputElement>("#announce-text").value;
  announce(message, { politeness });
  $("#announce-log").textContent = `Announced (${politeness}): ${message}`;
};
on("#announce-polite", () => speak("polite"));
on("#announce-assertive", () => speak("assertive"));

// 10. Region options
const applyOptions = () => {
  const animation = $<HTMLInputElement>("#opt-animation").checked;
  region.setOptions({
    position: $<HTMLSelectElement>("#opt-position").value as ToastPosition,
    swipeDirection: $<HTMLSelectElement>("#opt-swipe").value as SwipeDirection,
    expanded: $<HTMLInputElement>("#opt-expanded").checked ? true : undefined,
    animation,
  });
  mainSection.toggleAttribute("data-css-motion", !animation);
};
for (const id of [
  "#opt-position",
  "#opt-swipe",
  "#opt-expanded",
  "#opt-animation",
]) {
  $(id).addEventListener("change", applyOptions);
}

$("#app").dataset.ready = "true";
