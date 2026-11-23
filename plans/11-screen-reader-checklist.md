# Screen-reader verification checklist (VoiceOver + NVDA)

Status: **unverified — needs a human**. No screen reader was run in this environment.
Do not mark any scenario as passing without a human confirming the spoken output.

Product docs stay in READMEs; this file is a maintainer verification plan only
(there is intentionally no `docs/` folder).

Use a built example preview (`pnpm dev:<fw>` or `vite preview` / `next start`). Prefer
one adapter per pass; behaviour should match across Vanilla / React / Vue / Svelte /
Next.js / Astro islands.

---

## Setup

| Tool | OS | Notes |
| --- | --- | --- |
| VoiceOver | macOS | `Cmd+F5`; use VO keys (`Ctrl+Option`) |
| NVDA | Windows | Latest stable; browse mode then focus mode as needed |
| Browser | Safari (VO) / Chrome or Firefox (NVDA) | One browser per pass |

Before each scenario: reload the page so the Banner and Alerts are in their default open
state and the toast region is empty.

---

## Shared expectations

- Errors and warnings are **assertive**; info / success / plain / loading are **polite**.
- The toast region is a named landmark: **Notifications (F8)** (or the custom `label`).
- An empty region still exposes the landmark (no toast list items).
- Announcer nodes are visually hidden; their text is what SR software speaks for
  `announce()` / `useAnnounce()` and for toast/banner announcements that go through the
  page announcer.

---

## Scenarios

### T1 — Polite toast (VoiceOver + NVDA)

1. Activate **info** (or `toast()`).
2. **Expected spoken output:** something that includes the toast title
   (e.g. “A info toast”) via the **polite** live region; not interrupted as an alert.
3. Move VO/NVDA focus into the region (`F8` then browse the list) and confirm the toast
   is in the list once (not double-spoken as both live region and focused item unless
   the user navigates to it).
4. Status: **unverified — needs a human**

### T2 — Assertive toast (VoiceOver + NVDA)

1. Activate **error**.
2. **Expected spoken output:** title (e.g. “A error toast”) via the **assertive** live
   region / alert politeness; should interrupt polite speech.
3. Confirm `[data-notice-announcer="assertive"]` received the text (devtools) and that
   the polite region was not the one updated for this toast.
4. Status: **unverified — needs a human**

### T3 — Alert inline (VoiceOver + NVDA)

1. With the default **Error** alert open (`role="alert"`).
2. **Expected spoken output:** alert name/title “Error” (and description if the SR
   reads describedby) when landing on the alert or when it appears.
3. Activate the alert **Dismiss** control; confirm the alert leaves the accessibility
   tree / is no longer found as an alert.
4. Activate **Reopen all alerts**; confirm the Error alert is announced again as an alert.
5. Status: **unverified — needs a human**

### T4 — Banner reopen (VoiceOver + NVDA)

1. Note the open Banner title (**Scheduled maintenance tonight**); it is a
   `role="region"` landmark with an accessible name.
2. Uncheck **banner open** / dismiss the Banner.
3. Activate **Reopen (announces)**.
4. **Expected spoken output:** a banner-open announcement through the page announcer
   (politeness follows intent), then the Banner landmark is available again with its
   title/name.
5. Status: **unverified — needs a human**

### T5 — Announcer API (VoiceOver + NVDA)

1. Set the announce input to a unique phrase (e.g. “Report exported”).
2. Activate the polite announce control (`useAnnounce()` / `announce()`).
3. **Expected spoken output:** “Report exported” as polite status.
4. Activate **assertive**.
5. **Expected spoken output:** same phrase as assertive/alert politeness.
6. Status: **unverified — needs a human**

### T6 — F8 region focus (VoiceOver + NVDA)

1. Fire two toasts so the list is non-empty.
2. Press **F8**.
3. **Expected:** keyboard focus moves to the toast list (or region); SR reports the
   landmark name **Notifications (F8)** (or equivalent).
4. **Tab** into a toast; SR should read that toast’s title/action/close as focused.
5. Status: **unverified — needs a human**

### T7 — Escape dismiss + focus handoff (VoiceOver + NVDA)

1. From T6, with focus inside a toast, press **Escape**.
2. **Expected:** the focused toast dismisses; focus moves to another remaining toast or
   back to the list/region; SR announces the new focus target (not a lost-focus silence
   with no recovery).
3. Status: **unverified — needs a human**

---

## Recording results

When a human runs a scenario, replace the status line with:

```text
Status: pass | fail — <SR> / <browser> / <date> — notes…
```

Keep failures specific (what was spoken vs expected). Do not delete failed scenarios;
fix the product and add a regression test where possible.
