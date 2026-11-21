import {
  Alert,
  Banner,
  createToastStore,
  getDefaultToastStore,
  type NoticeIntent,
  Toast,
  type ToastRecord,
  ToastRegion,
  toast,
  useAnnounce,
  useToasts,
} from "@zealakit/notice-react";
import { type ReactNode, useState } from "react";

const fakeRequest = (ok: boolean) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(
      () => (ok ? resolve("saved") : reject(new Error("offline"))),
      1500,
    ),
  );

/** A custom toast built from the compound parts (the region sets the key). */
function ToastCard({ toast: record }: { toast: ToastRecord<ReactNode> }) {
  return (
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      {record.action && <Toast.Action />}
      {record.dismissible && <Toast.Close>×</Toast.Close>}
      <Toast.Progress />
    </Toast.Root>
  );
}

// Section 6: a store of its own, rendered inside the card.
const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
let widgetCount = 0;

function Header() {
  const { toasts, queued } = useToasts();
  return (
    <header>
      <h1>@zealakit/notice-react</h1>
      <p>
        Toast, Alert, Banner and Announcer for React. {toasts.length} visible,{" "}
        {queued} queued.
      </p>
    </header>
  );
}

export function App() {
  const [promiseOk, setPromiseOk] = useState(true);
  const [persistentId, setPersistentId] = useState<string>();
  const [limit, setLimit] = useState("3");
  const [overflow, setOverflow] = useState<"queue" | "dismiss-oldest">("queue");
  const [bannerOpen, setBannerOpen] = useState(true);
  const [alertsKey, setAlertsKey] = useState(0);
  const [text, setText] = useState("Report exported");
  const [logged, setLogged] = useState("");
  const [position, setPosition] = useState<
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right"
  >("bottom-right");
  const [swipe, setSwipe] = useState<"right" | "left" | "up" | "down" | "none">(
    "right",
  );
  const [expanded, setExpanded] = useState(false);
  const [animation, setAnimation] = useState(false);
  const announce = useAnnounce();

  const applyLimits = (
    nextLimit: string,
    nextOverflow: "queue" | "dismiss-oldest",
  ) => {
    setLimit(nextLimit);
    setOverflow(nextOverflow);
    getDefaultToastStore().configure({
      limit: Number(nextLimit),
      overflow: nextOverflow,
    });
  };
  const speak = (politeness: "polite" | "assertive") => {
    announce(text, { politeness });
    setLogged(`Announced (${politeness}): ${text}`);
  };

  return (
    <>
      <Banner.Root
        open={bannerOpen}
        onOpenChange={setBannerOpen}
        label="Announcements"
      >
        <Banner.Title>Scheduled maintenance tonight</Banner.Title>
        <Banner.Close label="Dismiss announcement">×</Banner.Close>
      </Banner.Root>

      <main>
        <Header />

        <section className="demo" aria-labelledby="h-intents">
          <h2 id="h-intents">1. Intents</h2>
          <div className="row">
            <button
              type="button"
              onClick={() =>
                toast("A plain toast", { description: "Neutral by default." })
              }
            >
              toast()
            </button>
            {(["info", "success", "warning", "error", "loading"] as const).map(
              (intent: Exclude<NoticeIntent, "neutral">) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() =>
                    toast[intent](`A ${intent} toast`, {
                      description: "Pick an intent for color and politeness.",
                    })
                  }
                >
                  {intent}
                </button>
              ),
            )}
          </div>
        </section>

        <section className="demo" aria-labelledby="h-promise">
          <h2 id="h-promise">2. Promise</h2>
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={promiseOk}
                onChange={(e) => setPromiseOk(e.target.checked)}
              />{" "}
              request succeeds
            </label>
            <button
              type="button"
              onClick={() => {
                const { result } = toast.promise(fakeRequest(promiseOk), {
                  loading: "Saving…",
                  success: (value: string) => (
                    <>
                      Changes <b>{value}</b>
                    </>
                  ),
                  error: (error: unknown) =>
                    `Could not save: ${(error as Error).message}`,
                });
                result.catch(() => {});
              }}
            >
              toast.promise()
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-update">
          <h2 id="h-update">3. Update and dismiss</h2>
          <div className="row">
            <button
              type="button"
              onClick={() =>
                setPersistentId(
                  toast.loading("Working…", {
                    duration: Number.POSITIVE_INFINITY,
                  }),
                )
              }
            >
              Create persistent
            </button>
            <button
              type="button"
              onClick={() =>
                persistentId &&
                toast.update(persistentId, {
                  title: "All done",
                  intent: "success",
                  duration: 4000,
                })
              }
            >
              Update it
            </button>
            <button type="button" onClick={() => toast.dismiss(persistentId)}>
              Dismiss it
            </button>
            <button type="button" onClick={() => toast.dismiss()}>
              Dismiss all
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-action">
          <h2 id="h-action">4. Action</h2>
          <div className="row">
            <button
              type="button"
              onClick={() =>
                toast("Message archived", {
                  action: {
                    label: "Undo",
                    altText: "Undo archive",
                    onClick: () => toast.info("Message restored"),
                  },
                })
              }
            >
              Archive with Undo
            </button>
            <button
              type="button"
              onClick={() =>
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
                })
              }
            >
              Retry that keeps the toast
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-limits">
          <h2 id="h-limits">5. Limits</h2>
          <div className="row">
            <label>
              limit{" "}
              <select
                value={limit}
                onChange={(e) => applyLimits(e.target.value, overflow)}
              >
                <option>1</option>
                <option>3</option>
                <option>5</option>
              </select>
            </label>
            <label>
              overflow{" "}
              <select
                value={overflow}
                onChange={(e) =>
                  applyLimits(
                    limit,
                    e.target.value as "queue" | "dismiss-oldest",
                  )
                }
              >
                <option value="queue">queue</option>
                <option value="dismiss-oldest">dismiss-oldest</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                for (let i = 1; i <= 6; i += 1) toast(`Toast ${i} of 6`);
              }}
            >
              Fire 6 toasts
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-widget">
          <h2 id="h-widget">6. Scoped store</h2>
          <p>This card has its own store and its own region.</p>
          <div className="row">
            <button
              type="button"
              onClick={() => {
                widgetCount += 1;
                widgetStore.add({ title: `Widget toast ${widgetCount}` });
              }}
            >
              Toast in this card
            </button>
          </div>
          <ToastRegion
            store={widgetStore}
            position="bottom-left"
            data-widget=""
            data-css-motion=""
          >
            {(record) => <ToastCard toast={record} />}
          </ToastRegion>
        </section>

        <section className="demo" aria-labelledby="h-alert">
          <h2 id="h-alert">7. Alert</h2>
          <div key={alertsKey} style={{ display: "grid", gap: 8 }}>
            <Alert.Root intent="info">
              <Alert.Title>Info</Alert.Title>
              <Alert.Description>Dismissible, polite.</Alert.Description>
              <Alert.Close>×</Alert.Close>
            </Alert.Root>
            <Alert.Root intent="error">
              <Alert.Title>Error</Alert.Title>
              <Alert.Description>Dismissible, assertive.</Alert.Description>
              <Alert.Close>×</Alert.Close>
            </Alert.Root>
            <Alert.Root intent="warning" duration={8000}>
              <Alert.Title>Timed</Alert.Title>
              <Alert.Description>
                Closes itself after 8 seconds; hover to pause.
              </Alert.Description>
              <Alert.Close>×</Alert.Close>
              <Alert.Progress />
            </Alert.Root>
          </div>
          <div className="row">
            <button type="button" onClick={() => setAlertsKey((k) => k + 1)}>
              Reopen all alerts
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-banner">
          <h2 id="h-banner">8. Banner</h2>
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={bannerOpen}
                onChange={(e) => setBannerOpen(e.target.checked)}
              />{" "}
              banner open (controlled)
            </label>
            <button type="button" onClick={() => setBannerOpen(true)}>
              Reopen (announces)
            </button>
          </div>
        </section>

        <section className="demo" aria-labelledby="h-announce">
          <h2 id="h-announce">9. Announce</h2>
          <div className="row">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Message to announce"
            />
            <button type="button" onClick={() => speak("polite")}>
              useAnnounce()
            </button>
            <button type="button" onClick={() => speak("assertive")}>
              assertive
            </button>
          </div>
          <p className="announcer-out">{logged}</p>
        </section>

        <section className="demo" aria-labelledby="h-options">
          <h2 id="h-options">10. Region options</h2>
          <div className="row">
            <label>
              position{" "}
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as typeof position)}
              >
                {[
                  "top-left",
                  "top-center",
                  "top-right",
                  "bottom-left",
                  "bottom-center",
                  "bottom-right",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              swipe{" "}
              <select
                value={swipe}
                onChange={(e) => setSwipe(e.target.value as typeof swipe)}
              >
                {["right", "left", "up", "down", "none"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={expanded}
                onChange={(e) => setExpanded(e.target.checked)}
              />{" "}
              expanded
            </label>
            <label>
              <input
                type="checkbox"
                checked={animation}
                onChange={(e) => setAnimation(e.target.checked)}
              />{" "}
              built-in animation
            </label>
          </div>
          <p>
            F8 focuses the toast list. Escape dismisses the focused toast. Hover
            pauses the timers.
          </p>
        </section>
      </main>

      <ToastRegion
        position={position}
        swipeDirection={swipe}
        expanded={expanded ? true : undefined}
        animation={animation}
        data-css-motion={animation ? undefined : ""}
      >
        {(record) => <ToastCard toast={record} />}
      </ToastRegion>
    </>
  );
}
