<script lang="ts">
import {
  Alert,
  announce,
  Banner,
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
  Toast,
  ToastRegion,
  toast,
  useToasts,
} from "@zealakit/notice-svelte";

const fakeRequest = (ok: boolean) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(
      () => (ok ? resolve("saved") : reject(new Error("offline"))),
      1500,
    ),
  );

const intents = ["info", "success", "warning", "error", "loading"] as const;
const positions = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;
const swipes = ["right", "left", "up", "down", "none"] as const;

const toasts = useToasts();

let promiseOk = $state(true);
let persistentId = $state<string>();
let limit = $state("3");
let overflow = $state<"queue" | "dismiss-oldest">("queue");
let bannerOpen = $state(true);
let alertsKey = $state(0);
let text = $state("Report exported");
let logged = $state("");
let position = $state<(typeof positions)[number]>("bottom-right");
let swipe = $state<(typeof swipes)[number]>("right");
let expanded = $state(false);
let animation = $state(false);

// Section 6: a store of its own, rendered inside the card.
const widgetStore = createToastStore<NoticeContent>({
  limit: 2,
  duration: 3000,
});
let widgetCount = 0;

function runPromise() {
  const { result } = toast.promise(fakeRequest(promiseOk), {
    loading: "Saving…",
    success: (value: string) => `Changes ${value}`,
    error: (error: unknown) => `Could not save: ${(error as Error).message}`,
  });
  result.catch(() => {});
}

function applyLimits() {
  getDefaultToastStore().configure({ limit: Number(limit), overflow });
}

function speak(politeness: "polite" | "assertive") {
  announce(text, { politeness });
  logged = `Announced (${politeness}): ${text}`;
}
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close label="Dismiss announcement">×</Banner.Close>
</Banner.Root>

<main>
  <header>
    <h1>@zealakit/notice-svelte</h1>
    <p>
      Toast, Alert, Banner and Announcer for Svelte 5. {toasts.current.toasts.length} visible,
      {toasts.current.queued} queued.
    </p>
  </header>

  <section class="demo" aria-labelledby="h-intents">
    <h2 id="h-intents">1. Intents</h2>
    <div class="row">
      <button type="button" onclick={() => toast("A plain toast", { description: "Neutral by default." })}>toast()</button>
      {#each intents as intent (intent)}
        <button type="button" onclick={() => toast[intent](`A ${intent} toast`, { description: "Pick an intent for color and politeness." })}>
          {intent}
        </button>
      {/each}
    </div>
  </section>

  <section class="demo" aria-labelledby="h-promise">
    <h2 id="h-promise">2. Promise</h2>
    <div class="row">
      <label><input type="checkbox" bind:checked={promiseOk} /> request succeeds</label>
      <button type="button" onclick={runPromise}>toast.promise()</button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-update">
    <h2 id="h-update">3. Update and dismiss</h2>
    <div class="row">
      <button type="button" onclick={() => (persistentId = toast.loading("Working…", { duration: Number.POSITIVE_INFINITY }))}>Create persistent</button>
      <button type="button" onclick={() => persistentId && toast.update(persistentId, { title: "All done", intent: "success", duration: 4000 })}>Update it</button>
      <button type="button" onclick={() => toast.dismiss(persistentId)}>Dismiss it</button>
      <button type="button" onclick={() => toast.dismiss()}>Dismiss all</button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-action">
    <h2 id="h-action">4. Action</h2>
    <div class="row">
      <button
        type="button"
        onclick={() => toast("Message archived", { action: { label: "Undo", altText: "Undo archive", onClick: () => toast.info("Message restored") } })}
      >
        Archive with Undo
      </button>
      <button
        type="button"
        onclick={() =>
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
          })}
      >
        Retry that keeps the toast
      </button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-limits">
    <h2 id="h-limits">5. Limits</h2>
    <div class="row">
      <label>limit
        <select bind:value={limit} onchange={applyLimits}>
          <option>1</option>
          <option>3</option>
          <option>5</option>
        </select>
      </label>
      <label>overflow
        <select bind:value={overflow} onchange={applyLimits}>
          <option value="queue">queue</option>
          <option value="dismiss-oldest">dismiss-oldest</option>
        </select>
      </label>
      <button type="button" onclick={() => { for (let i = 1; i <= 6; i += 1) toast(`Toast ${i} of 6`); }}>Fire 6 toasts</button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-widget">
    <h2 id="h-widget">6. Scoped store</h2>
    <p>This card has its own store and its own region.</p>
    <div class="row">
      <button type="button" onclick={() => widgetStore.add({ title: `Widget toast ${++widgetCount}` })}>Toast in this card</button>
    </div>
    <ToastRegion store={widgetStore} position="bottom-left" data-widget="" data-css-motion="">
      {#snippet children(t)}
        <Toast.Root toast={t}>
          <Toast.Title />
          <Toast.Description />
          <Toast.Close>×</Toast.Close>
          <Toast.Progress />
        </Toast.Root>
      {/snippet}
    </ToastRegion>
  </section>

  <section class="demo" aria-labelledby="h-alert">
    <h2 id="h-alert">7. Alert</h2>
    {#key alertsKey}
      <div style="display: grid; gap: 8px">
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
          <Alert.Description>Closes itself after 8 seconds; hover to pause.</Alert.Description>
          <Alert.Close>×</Alert.Close>
          <Alert.Progress />
        </Alert.Root>
      </div>
    {/key}
    <div class="row">
      <button type="button" onclick={() => alertsKey++}>Reopen all alerts</button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-banner">
    <h2 id="h-banner">8. Banner</h2>
    <div class="row">
      <label><input type="checkbox" bind:checked={bannerOpen} /> banner open (bind:open)</label>
      <button type="button" onclick={() => (bannerOpen = true)}>Reopen (announces)</button>
    </div>
  </section>

  <section class="demo" aria-labelledby="h-announce">
    <h2 id="h-announce">9. Announce</h2>
    <div class="row">
      <input type="text" bind:value={text} aria-label="Message to announce" />
      <button type="button" onclick={() => speak("polite")}>announce()</button>
      <button type="button" onclick={() => speak("assertive")}>assertive</button>
    </div>
    <p class="announcer-out">{logged}</p>
  </section>

  <section class="demo" aria-labelledby="h-options">
    <h2 id="h-options">10. Region options</h2>
    <div class="row">
      <label>position
        <select bind:value={position}>
          {#each positions as value (value)}<option>{value}</option>{/each}
        </select>
      </label>
      <label>swipe
        <select bind:value={swipe}>
          {#each swipes as value (value)}<option>{value}</option>{/each}
        </select>
      </label>
      <label><input type="checkbox" bind:checked={expanded} /> expanded</label>
      <label><input type="checkbox" bind:checked={animation} /> built-in animation</label>
    </div>
    <p>F8 focuses the toast list. Escape dismisses the focused toast. Hover pauses the timers.</p>
  </section>
</main>

<ToastRegion
  {position}
  swipeDirection={swipe}
  expanded={expanded ? true : undefined}
  {animation}
  data-css-motion={animation ? undefined : ""}
>
  {#snippet children(t)}
    <Toast.Root toast={t}>
      <Toast.Title />
      <Toast.Description />
      {#if t.action}<Toast.Action />{/if}
      {#if t.dismissible}<Toast.Close>×</Toast.Close>{/if}
      <Toast.Progress />
    </Toast.Root>
  {/snippet}
</ToastRegion>
