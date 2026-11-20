# Plan 05 · part 2: React adapter — `Alert.*`, `Banner.*`, `useAnnounce`, SSR

Status: **proposal — not implemented**.

Order: **05-2**. Runs after `05-react-1.md`.

Scope: `packages/react/src/{components/alert/**,components/banner/**,components/dismissible/**,hooks/use-announce.ts,index.ts}`,
`packages/react/tests/{alert,banner,use-announce,ssr,exports}.test.ts`.

**Scope rule:** same as 05-1. Alert and Banner share one internal implementation over
`createDismissibleController` (03-2 §5); only `kind`, default props and exported names differ.

---

## 1. Files

```text
packages/react/src/components/
├── dismissible/
│   ├── create-dismissible-parts.tsx   # factory: (kind) → { Root, Title, Description, Action, Close, Progress }
│   └── context.ts                     # DismissibleContext (controller)
├── alert/index.ts                     # Alert namespace + flat AlertRoot… exports
└── banner/index.ts                    # Banner namespace + flat BannerRoot… exports
packages/react/src/hooks/use-announce.ts
```

---

## 2. Root props

```tsx
export type AlertRootProps = {
  open?: boolean;
  defaultOpen?: boolean;                 // default true
  onOpenChange?: (open: boolean, reason: DismissibleChangeReason) => void;
  intent?: NoticeIntent;
  politeness?: NoticePoliteness;
  duration?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  pauseWhenHidden?: boolean;
  animation?: AnimationSetting;
  /** Keep the root mounted (with `hidden`) while closed. Default false. */
  forceMount?: boolean;
  asChild?: boolean;
} & Omit<ComponentPropsWithoutRef<"div">, "children"> & { children?: ReactNode };

export type BannerRootProps = AlertRootProps & {
  announce?: boolean;   // default true
  label?: string;
};
```

- Controller via `useController(createDismissibleController, { kind, ...props, id })` with
  `id = useId()` (SSR-stable, 03-2 §5.4).
- Controlled/uncontrolled: passes `open` through `setOptions`; `onOpenChange` forwarded.
  Switching between controlled and uncontrolled after mount → `warnOnce` (React convention).
- Render: `present || forceMount` → `<div {...rootProps}>`; else `null`. `rootProps` includes
  `hidden` when `!present && forceMount` (from Core).
- State from `useSyncExternalStore(controller.subscribe, controller.getState, getState)`; the
  server state is the initial `open` value (`present = open`), so SSR markup equals the first
  client render.

## 3. Parts

Same table as Toast (05-1 §6) with these differences:

| Part | Element | Notes |
| --- | --- | --- |
| `Alert.Title` / `Banner.Title` | `div` | registers id |
| `*.Description` | `div` | registers id |
| `*.Action` | `button` | consumer `onClick` only; never closes (03-2 §5.3) |
| `*.Close` | `button` | `label?: string`; closes with reason `close` |
| `*.Progress` | `div` | `data-timer="none"` without `duration` |

No default content (Alert/Banner content is always consumer markup). Parts outside a Root
throw `[notice-react] <Alert.Title> must be rendered inside <Alert.Root>.`

Exports: `Alert` = `{ Root, Title, Description, Action, Close, Progress }`, `Banner` = same,
flat `AlertRoot`, `AlertTitle`, …, `BannerRoot`, … and all `*Props` types.

## 4. `useAnnounce`

```ts
export function useAnnounce(): (message: string, options?: AnnounceOptions) => void;
```

- Returns a **stable** function (`useCallback` with no deps) that calls Core `announce`.
- Calls made after unmount are ignored (ref flag), so async callbacks don't announce for a
  page the user left.
- Safe during SSR (Core `announce` is a no-op without DOM); calling it during render is not
  supported (documented: call from effects/handlers).
- `announce` itself is also exported for non-component code.

---

## 5. SSR and client boundary

- Every module that uses hooks or JSX starts with `"use client"`; `index.ts` too (Overlay
  pattern), so Next.js App Router consumers can import from Server Components files and render
  `<ToastRegion />` in a layout.
- `toast` and `createToastStore` are plain functions; calling `toast()` in a Server Component
  hits the SSR guard (02-2 §5) and warns once.
- `renderToString` of a page containing `ToastRegion`, `Alert.Root`, `Banner.Root` must not
  touch `window`/`document` and must produce the same markup the client hydrates (no
  hydration warnings).

## 6. Final barrel (`src/index.ts`)

```text
"use client";
ToastRegion, Toast, ToastRoot, ToastTitle, ToastDescription, ToastAction, ToastClose,
ToastProgress, DefaultToast,
Alert, AlertRoot, AlertTitle, AlertDescription, AlertAction, AlertClose, AlertProgress,
Banner, BannerRoot, BannerTitle, BannerDescription, BannerAction, BannerClose, BannerProgress,
useToasts, useAnnounce,
toast, createToastStore, getDefaultToastStore, announce,
types: *Props, ToastRecord, ToastOptions, ToastUpdate, ToastId, ToastStore, ToastStoreOptions,
ToastStoreSnapshot, ToastDismissReason, ToastPromiseStates, ToastPromiseResult, ToastFn,
NoticeIntent, NoticePoliteness, ToastPosition, SwipeDirection, DismissibleChangeReason,
AnnounceOptions, AnimationSetting, AnimationConfig, AnimationEasing
```

Nothing else. `normalize-props`, `Slot`, contexts and `useController` stay internal.

## 7. Tests (this part)

| File | Cases |
| --- | --- |
| `alert.test.ts` | role status/alert by intent and politeness; labelledby/describedby; uncontrolled close; controlled (open stays until parent updates); onOpenChange reasons; forceMount hidden; duration + Progress + hover pause; exit waits before unmount |
| `banner.test.ts` | region role; label fallback; announce only on reopen, not on mount; `announce={false}` |
| `use-announce.test.ts` | stable identity across renders; announcer text after 100 ms; no-op after unmount |
| `ssr.test.ts` | `renderToString` of region + alert + banner without DOM globals (separate process); then hydrate in happy-dom with no console errors |
| `exports.test.ts` | barrel keys equal §6 list (snapshot of `Object.keys`) |

## 8. Done when

`pnpm --filter @zealakit/notice-react run typecheck` / `test` pass; export snapshot matches §6;
`examples/react` and `examples/nextjs` (08) compile against it.
