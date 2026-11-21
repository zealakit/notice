<script setup lang="ts">
import {
  Alert,
  Banner,
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
  Toast,
  ToastRegion,
  toast,
  useAnnounce,
  useToasts,
} from "@zealakit/notice-vue";
import { computed, h, ref } from "vue";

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

const snapshot = useToasts();
const announce = useAnnounce();

const promiseOk = ref(true);
const persistentId = ref<string>();
const limit = ref("3");
const overflow = ref<"queue" | "dismiss-oldest">("queue");
const bannerOpen = ref(true);
const alertsKey = ref(0);
const text = ref("Report exported");
const logged = ref("");
const position = ref<(typeof positions)[number]>("bottom-right");
const swipe = ref<(typeof swipes)[number]>("right");
const expanded = ref(false);
const animation = ref(false);

// Section 6: a store of its own, rendered inside the card.
const widgetStore = createToastStore<NoticeContent>({
  limit: 2,
  duration: 3000,
});
let widgetCount = 0;

const motionAttr = computed(() => (animation.value ? undefined : ""));

function runPromise() {
  const { result } = toast.promise(fakeRequest(promiseOk.value), {
    loading: "Saving…",
    success: (value: string) => h("span", ["Changes ", h("b", value)]),
    error: (error: unknown) => `Could not save: ${(error as Error).message}`,
  });
  result.catch(() => {});
}

function applyLimits() {
  getDefaultToastStore().configure({
    limit: Number(limit.value),
    overflow: overflow.value,
  });
}

function speak(politeness: "polite" | "assertive") {
  announce(text.value, { politeness });
  logged.value = `Announced (${politeness}): ${text.value}`;
}
</script>

<template>
  <Banner.Root v-model:open="bannerOpen" label="Announcements">
    <Banner.Title>Scheduled maintenance tonight</Banner.Title>
    <Banner.Close label="Dismiss announcement">×</Banner.Close>
  </Banner.Root>

  <main>
    <header>
      <h1>@zealakit/notice-vue</h1>
      <p>
        Toast, Alert, Banner and Announcer for Vue. {{ snapshot.toasts.length }} visible,
        {{ snapshot.queued }} queued.
      </p>
    </header>

    <section class="demo" aria-labelledby="h-intents">
      <h2 id="h-intents">1. Intents</h2>
      <div class="row">
        <button type="button" @click="toast('A plain toast', { description: 'Neutral by default.' })">toast()</button>
        <button
          v-for="intent in intents"
          :key="intent"
          type="button"
          @click="toast[intent](`A ${intent} toast`, { description: 'Pick an intent for color and politeness.' })"
        >
          {{ intent }}
        </button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-promise">
      <h2 id="h-promise">2. Promise</h2>
      <div class="row">
        <label><input v-model="promiseOk" type="checkbox" /> request succeeds</label>
        <button type="button" @click="runPromise">toast.promise()</button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-update">
      <h2 id="h-update">3. Update and dismiss</h2>
      <div class="row">
        <button type="button" @click="persistentId = toast.loading('Working…', { duration: Infinity })">Create persistent</button>
        <button type="button" @click="persistentId && toast.update(persistentId, { title: 'All done', intent: 'success', duration: 4000 })">Update it</button>
        <button type="button" @click="toast.dismiss(persistentId)">Dismiss it</button>
        <button type="button" @click="toast.dismiss()">Dismiss all</button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-action">
      <h2 id="h-action">4. Action</h2>
      <div class="row">
        <button
          type="button"
          @click="toast('Message archived', { action: { label: 'Undo', altText: 'Undo archive', onClick: () => toast.info('Message restored') } })"
        >
          Archive with Undo
        </button>
        <button
          type="button"
          @click="
            toast.error('Sync failed', {
              duration: Infinity,
              action: {
                label: 'Retry',
                altText: 'Retry the sync',
                onClick: (event) => {
                  event.preventDefault(); // keep this toast open
                  toast.info('Retrying…');
                },
              },
            })
          "
        >
          Retry that keeps the toast
        </button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-limits">
      <h2 id="h-limits">5. Limits</h2>
      <div class="row">
        <label>limit
          <select v-model="limit" @change="applyLimits">
            <option>1</option>
            <option>3</option>
            <option>5</option>
          </select>
        </label>
        <label>overflow
          <select v-model="overflow" @change="applyLimits">
            <option value="queue">queue</option>
            <option value="dismiss-oldest">dismiss-oldest</option>
          </select>
        </label>
        <button type="button" @click="Array.from({ length: 6 }, (_, i) => toast(`Toast ${i + 1} of 6`))">Fire 6 toasts</button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-widget">
      <h2 id="h-widget">6. Scoped store</h2>
      <p>This card has its own store and its own region.</p>
      <div class="row">
        <button type="button" @click="widgetStore.add({ title: `Widget toast ${++widgetCount}` })">Toast in this card</button>
      </div>
      <ToastRegion :store="widgetStore" position="bottom-left" data-widget="" data-css-motion="">
        <template #default="{ toast: t }">
          <Toast.Root :toast="t">
            <Toast.Title />
            <Toast.Description />
            <Toast.Close>×</Toast.Close>
            <Toast.Progress />
          </Toast.Root>
        </template>
      </ToastRegion>
    </section>

    <section class="demo" aria-labelledby="h-alert">
      <h2 id="h-alert">7. Alert</h2>
      <div :key="alertsKey" style="display: grid; gap: 8px">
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
        <Alert.Root intent="warning" :duration="8000">
          <Alert.Title>Timed</Alert.Title>
          <Alert.Description>Closes itself after 8 seconds; hover to pause.</Alert.Description>
          <Alert.Close>×</Alert.Close>
          <Alert.Progress />
        </Alert.Root>
      </div>
      <div class="row">
        <button type="button" @click="alertsKey++">Reopen all alerts</button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-banner">
      <h2 id="h-banner">8. Banner</h2>
      <div class="row">
        <label><input v-model="bannerOpen" type="checkbox" /> banner open (v-model:open)</label>
        <button type="button" @click="bannerOpen = true">Reopen (announces)</button>
      </div>
    </section>

    <section class="demo" aria-labelledby="h-announce">
      <h2 id="h-announce">9. Announce</h2>
      <div class="row">
        <input v-model="text" type="text" aria-label="Message to announce" />
        <button type="button" @click="speak('polite')">useAnnounce()</button>
        <button type="button" @click="speak('assertive')">assertive</button>
      </div>
      <p class="announcer-out">{{ logged }}</p>
    </section>

    <section class="demo" aria-labelledby="h-options">
      <h2 id="h-options">10. Region options</h2>
      <div class="row">
        <label>position
          <select v-model="position">
            <option v-for="value in positions" :key="value">{{ value }}</option>
          </select>
        </label>
        <label>swipe
          <select v-model="swipe">
            <option v-for="value in swipes" :key="value">{{ value }}</option>
          </select>
        </label>
        <label><input v-model="expanded" type="checkbox" /> expanded</label>
        <label><input v-model="animation" type="checkbox" /> built-in animation</label>
      </div>
      <p>F8 focuses the toast list. Escape dismisses the focused toast. Hover pauses the timers.</p>
    </section>
  </main>

  <ToastRegion
    :position="position"
    :swipe-direction="swipe"
    :expanded="expanded ? true : undefined"
    :animation="animation"
    :data-css-motion="motionAttr"
  >
    <template #default="{ toast: t }">
      <Toast.Root :toast="t">
        <Toast.Title />
        <Toast.Description />
        <Toast.Action v-if="t.action" />
        <Toast.Close v-if="t.dismissible">×</Toast.Close>
        <Toast.Progress />
      </Toast.Root>
    </template>
  </ToastRegion>
</template>
