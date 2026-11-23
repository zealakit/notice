# Plan 12: Oxc lint and format migration

Status: implemented.

## Outcome

- Pinned `oxlint@1.94.0` and `oxfmt@0.79.0`. `@biomejs/biome` and `biome.json` are gone.
- `pnpm lint` runs `oxlint`; `pnpm lint:fix` runs `oxlint --fix`; `pnpm format` runs `oxfmt`;
  `pnpm format:check` runs `oxfmt --check`. `pnpm check` includes `format:check`.
- `.oxlintrc.json` enables the `correctness` category plus the mapped rules below.
  `react/rules-of-hooks` is scoped to React files because Oxlint reports Vue composables as
  conditional hooks. `no-unused-expressions` is off: Biome did not enable it, and it flags the
  intentional `live.current;` dependency reads in Svelte parts. The Unicorn correctness rules
  that Biome did not cover are off.
- `.oxfmtrc.json` uses `printWidth: 80`, not 100. The repository's Biome configuration never
  set `lineWidth`, so 80 was today's real output; 100 would have reflowed 149 files instead of
  the three source files that actually changed. Formatting is TS/TSX/JS/JSON/CSS/Astro only:
  Vue and Svelte are ignored, as are HTML, Markdown, and YAML. Import and `package.json`
  sorting are off.
- The formatting-only commit `a7b96c4` is listed in `.git-blame-ignore-revs`. It changed
  `examples/astro/src/pages/index.astro`, `packages/vue/src/components/toast-region.ts`, and
  `scripts/bundle-core.mjs`; no behavior changed.
- Suppressions now use `// oxlint-disable-next-line <plugin>/<rule> -- <reason>` with
  `reportUnusedDisableDirectives: "error"`. The two remaining suppressions are the Svelte
  `no-explicit-any` cases. The `noComponentHookFactories` suppression was removed because
  Oxlint has no equivalent and the rule no longer exists.
- CI runs `Lint` and `Format check` as separate steps, followed by build, typecheck, test,
  animation parity, size, and README checks. Editor settings recommend `oxc.oxc-vscode` and use
  it for JS/TS/JSON formatting plus `source.fixAll.oxc`.

## Rule mapping

Every rule below was checked against `oxlint --rules` in the installed version.

| Biome rule | Oxlint replacement | Status |
| --- | --- | --- |
| `suspicious/noExplicitAny` | `typescript/no-explicit-any` | enabled; two reasoned suppressions |
| `correctness/useExhaustiveDependencies` | `react/exhaustive-deps` (reports as `react-hooks/exhaustive-deps`) | enabled; no current findings |
| `correctness/useHookAtTopLevel` | `react/rules-of-hooks` | enabled for React paths only |
| `correctness/noUnusedVariables` / `noUnusedImports` | `no-unused-vars` | correctness category |
| `correctness/noUnsafeOptionalChaining` | `no-unsafe-optional-chaining` | correctness category |
| `suspicious/noAssignInExpressions` | `no-return-assign` and `no-cond-assign` | enabled; partial |
| `complexity/noUselessFragments` | `react/jsx-no-useless-fragment` | enabled |
| `complexity/useLiteralKeys` | `typescript/dot-notation` | enabled; no current findings |
| `a11y/noAriaHiddenOnFocusable` | `jsx-a11y/no-aria-hidden-on-focusable` | enabled |
| `a11y/noInteractiveElementToNoninteractiveRole` | `jsx-a11y/no-interactive-element-to-noninteractive-role` | enabled |
| `a11y/useSemanticElements` | `jsx-a11y/prefer-tag-over-role` | enabled |
| `a11y/noNoninteractiveTabindex` | `jsx-a11y/no-noninteractive-tabindex` | enabled |
| `a11y/useFocusableInteractive` | `jsx-a11y/interactive-supports-focus` | enabled |
| `a11y/useKeyWithClickEvents` | `jsx-a11y/click-events-have-key-events` | enabled (Biome had it on) |
| `a11y/noStaticElementInteractions` | `jsx-a11y/no-static-element-interactions` | enabled (Biome had it on) |
| `a11y/useAriaPropsSupportedByRole` | `jsx-a11y/role-supports-aria-props` | enabled (Biome had it on) |
| `correctness/noComponentHookFactories` | no equivalent | suppression removed |
| `style/noNonNullAssertion` | `typescript/no-non-null-assertion` | not enabled; absent from Biome's effective profile |
| `suspicious/useIterableCallbackReturn` | `array-callback-return` | enabled |
| `style/useConsistentTypeDefinitions` | `typescript/consistent-type-definitions` | enabled with `type` |
| `style/useImportType` | `typescript/consistent-type-imports` | enabled; `import()` annotations allowed |
| `complexity/useDateNow` | `unicorn/prefer-date-now` | enabled |
| `complexity/useFlatMap` | `unicorn/prefer-array-flat-map` | enabled |
| `complexity/useIndexOf` | `unicorn/prefer-array-index-of` | enabled |
| `complexity/useNumericLiterals` | `prefer-numeric-literals` | enabled |
| `complexity/useRegexLiterals` | `prefer-regex-literals` | enabled |
| `style/useArrayLiterals` | `no-array-constructor` | enabled |
| `style/useConst` | `prefer-const` | enabled |
| `style/useExponentiationOperator` | `prefer-exponentiation-operator` | enabled |
| `style/useNodejsImportProtocol` | `unicorn/prefer-node-protocol` | enabled |
| `style/useTemplate` | `prefer-template` | enabled |
| `security/noGlobalEval` | `no-eval` | correctness category |
| `security/noScriptUrl` | `no-script-url` | enabled |
| `security/noDangerouslySetInnerHtml` | `react/no-danger` | enabled |
| `security/noDangerouslySetInnerHtmlWithChildren` | `react/no-danger-with-children` | enabled |
| `security/noBlankTarget` | `react/jsx-no-target-blank` | enabled |
| `suspicious/noDoubleEquals` | `eqeqeq` | enabled |
| `suspicious/noEmptyBlock` | `no-empty` | enabled |
| `suspicious/noFallthroughSwitchClause` | `no-fallthrough` | enabled |
| `suspicious/noRedeclare` | `no-redeclare` | enabled |
| `suspicious/noTsIgnore` | `typescript/ban-ts-comment` | enabled |
| `suspicious/noGlobalIsNan` / `noGlobalIsFinite` | `unicorn/prefer-number-properties` | enabled; partial |
| `suspicious/noArrayIndexKey` | `react/no-array-index-key` | enabled |
| `suspicious/noCommentText` | `react/jsx-no-comment-textnodes` | enabled |
| `suspicious/noReactStringRefs` | `react/no-string-refs` | enabled |
| `suspicious/noDuplicateJsxProps` | `react/jsx-no-duplicate-props` | enabled |
| `suspicious/useDefaultSwitchClauseLast` | `default-case-last` | enabled |
| `suspicious/useGetterReturn` | `getter-return` | correctness category |
| `suspicious/useIsArray` | `unicorn/no-instanceof-array` | available; not enabled |
| `suspicious/noDocumentCookie` | `unicorn/no-document-cookie` | available; not enabled |
| `complexity/noStaticOnlyClass` | `unicorn/no-static-only-class` | available; not enabled |
| `complexity/noUselessSwitchCase` | `unicorn/no-useless-switch-case` | available; not enabled |
| `complexity/noUselessTypeConstraint` | `typescript/no-unnecessary-type-constraint` | available; not enabled |
| `complexity/useOptionalChain` | `typescript/prefer-optional-chain` | available (nursery); not enabled |
| `correctness/useIsNan` | `use-isnan` | correctness category |
| `correctness/useValidTypeof` | `valid-typeof` | correctness category |
| `correctness/useParseIntRadix` | `radix` | enabled |
| `correctness/useValidForDirection` | `for-direction` | correctness category |
| `correctness/useJsxKeyInIterable` | `react/jsx-key` | enabled |
| `correctness/noDuplicateAttributes` | `react/jsx-no-duplicate-props` | enabled |
| `correctness/noVoidElementsWithChildren` | `react/void-dom-elements-no-children` | enabled |
| `correctness/noInvalidBuiltinInstantiation` | `no-new-native-nonconstructor` | correctness category |
| `correctness/noPrecisionLoss` | `no-loss-of-precision` | correctness category |
| `correctness/noGlobalObjectCalls` | `no-obj-calls` | correctness category |
| `correctness/noSwitchDeclarations` | `no-case-declarations` | available; not enabled |
| `correctness/noInnerDeclarations` | `no-inner-declarations` | available; not enabled |
| `correctness/noConstructorReturn` | `no-constructor-return` | available; not enabled |
| `complexity/noArguments` | `prefer-rest-params` | available; not enabled |
| `complexity/noUselessLabel` | `no-extra-label` | available; not enabled |
| `complexity/noUselessEmptyExport` | `no-useless-empty-export` | available; not enabled |
| `complexity/noUselessContinue` | `no-continue` | available; broader, not enabled |
| `complexity/useArrowFunction` | `prefer-arrow-callback` | available; broader, not enabled |
| `complexity/noUselessUndefinedInitialization` | `unicorn/no-useless-undefined` | available; broader, not enabled |
| `correctness/noInvalidUseBeforeDeclaration` | `no-use-before-define` | available; broader, not enabled |
| `correctness/noVoidTypeReturn` | `typescript/no-confusing-void-expression` | available; broader, not enabled |
| `complexity/noUselessThisAlias` | `typescript/no-this-alias` | correctness category; broader |

The a11y rules not named above map to their `jsx-a11y/*` equivalents and are enabled:
`alt-text`, `anchor-ambiguous-text`, `anchor-has-content`, `anchor-is-valid`,
`aria-activedescendant-has-tabindex`, `aria-props`, `aria-proptypes`,
`aria-unsupported-elements`, `autocomplete-valid`, `heading-has-content`, `html-has-lang`,
`iframe-has-title`, `img-redundant-alt`, `label-has-associated-control`,
`media-has-caption`, `mouse-events-have-key-events`, `no-access-key`, `no-autofocus`,
`no-distracting-elements`, `no-noninteractive-element-to-interactive-role`,
`no-redundant-roles`, `scope`, `tabindex-no-positive`. `react/button-has-type` covers
`a11y/useButtonType`.

## Gaps

- **CSS linting:** Oxlint has no CSS support. Biome's CSS rules have no equivalent:
  `noUnknownPseudoClass`, `noUnknownTypeSelector`, `noUnknownPseudoElement`,
  `noUnknownFunction`, `noUnknownUnit`, `noUnknownMediaFeatureName`,
  `noInvalidPositionAtImportRule`, `noInvalidGridAreas`,
  `noInvalidDirectionInLinearGradient`, `noMissingVarFunction`,
  `noDuplicateProperties`, `noDuplicateCustomProperties`, `noDuplicateFontNames`,
  `noDuplicateAtImportRules`, `noDuplicateSelectorsKeyframeBlock`,
  `noImportantInKeyframe`, `noDescendingSpecificity`, `useGenericFontNames`.
- **Vue linting:** the Oxlint Vue plugin is not enabled. Biome's Vue rules have no active
  equivalent here (`noVue*`, `useVue*`, `useScopedStyles`).
- **JSON/HTML:** Oxlint does not lint JSON or HTML. Biome checked the JSON manifests and the
  example HTML; Oxlint only parses JS/TS/JSX/TSX/Vue/Svelte/Astro.
- **Formatting:** Vue, Svelte, HTML, Markdown, and YAML stay unformatted. CSS and Astro are
  formatted. Svelte's Oxfmt plugin is off because it would reflow all Svelte parts; Vue is
  ignored because the template reflow changes text whitespace in the examples.
- **JS rules with no active equivalent:** `noComponentHookFactories`, `noDuplicateParameters`,
  `noThenProperty`, `useAdjacentOverloadSignatures`, `noStringCaseMismatch`,
  `noTypeOnlyImportAttributes`, `useReactAsyncServerFunction`, `noConstantMathMinMaxClamp`,
  `noApproximativeNumericConstant`, `noImplicitAnyLet`, `noQuickfixBiome`,
  `noBiomeFirstException`, `useBiomeIgnoreFolder`, `noUselessStringRaw`,
  `noEmptyTypeParameters`, `noDuplicatePrivateClassMembers`, `noInitializerWithDefinite`,
  `noThisInStatic`, `noRedundantUseStrict`, `noInlineScriptId`, `noMathMinMax`,
  `noSimpleNumberKeys`, `noFlatMapIdentity`, `noDynamicNamespaceImportAccess`,
  `noSvgWithoutTitle`, `useGoogleFontDisplay`, `useGoogleFontPreconnect`.
- **Next.js rules not active:** the Next.js plugin is not enabled, so `noImgElement`,
  `noUnwantedPolyfillio`, `noHeadElement`, `noHeadImportInDocument`, and
  `noDocumentImportInPage` have no active replacement. `useDomNodeTextContent` maps to
  `unicorn/prefer-dom-node-text-content` but is not enabled.

This is a deliberate parity drop, not an invitation to add ESLint. Type-aware lint
(`oxlint-tsgolint`) stays off; `pnpm typecheck` already runs TypeScript.

## Verification

`pnpm lint`, `pnpm format:check`, `pnpm build`, `pnpm typecheck`, `pnpm test`,
`pnpm check:animation`, `pnpm check:size`, `pnpm readme:check`, `pnpm check`, and every example
build pass. `pnpm lint` completes in about 0.15 s here; the recorded Biome baseline reported
193 ms of linting for the same tree.
