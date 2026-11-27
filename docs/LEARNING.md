# Learning notes

Concepts as they come up in Cartora. Each note covers the problem, why we use it, where
it lives, and the trade-off. Short on purpose: the code is the long version.

---

## Expo Router: files are screens, layouts are wrappers

- **Problem:** a mobile app needs tabs, stacks (push/back), and modals, all deep-linkable.
- **How it works:** each file in `mobile/app/` is a route. `_layout.tsx` decides how its
  folder's children are presented (`<Stack>`, `<Tabs>`). Parentheses, as in `(tabs)`,
  group routes without adding a URL segment.
- **In Cartora:** `app/_layout.tsx` (root stack) → `app/(tabs)/_layout.tsx` (five tabs).
  Detail screens like `receipts/[id]` will be stack screens over the tabs.
- **Java analogy:** like a servlet filter chain. Each `_layout` wraps every route beneath it.
- **Trade-off:** the folder structure *is* the navigation, so moving files changes URLs.
- **Docs:** https://docs.expo.dev/router/introduction/

## Expo Go vs development builds

- **Expo Go** is a prebuilt app that downloads your JavaScript from Metro (the bundler)
  on your machine. Fast, with no Xcode build, but it only contains Expo SDK native code.
- **Development build:** your own version of Expo Go, compiled with any native modules
  you add. Needed for on-device OCR (Apple Vision / ML Kit) in week 4.
- **Docs:** https://docs.expo.dev/develop/development-builds/introduction/

## Design tokens without CSS

- **Problem:** the prototype's colors are CSS variables in OKLCH. React Native has no CSS
  cascade, no variables, and no `oklch()`.
- **Solution:** `mobile/scripts/generate-colors.mjs` converts OKLCH to sRGB hex (OKLab
  matrices, gamut-clipped) and writes `theme/colors.ts` + `colors.json`. Re-run with
  `npm run generate:colors` if the source changes; never hand-edit.
- **Trade-off:** generated files are committed (reviewable diffs, no build step at
  runtime) but must be regenerated deliberately.

## Custom fonts in React Native

- Each weight is its own font family (`InstrumentSans_600SemiBold`). `fontWeight: '600'`
  does not reliably switch files, especially on Android, so we select fonts by role.
- Fonts load asynchronously at startup (`useFonts` in `app/_layout.tsx`). The splash
  screen stays up until they are ready, which avoids a flash of the system font.
- Per-weight imports (`@expo-google-fonts/instrument-sans/600SemiBold`) keep unused
  weights out of the bundle.

## NativeWind: Tailwind classes on native views

- **What it does:** at bundle time, Tailwind generates CSS from the classes it finds;
  NativeWind compiles that CSS into React Native style objects. At runtime, `className`
  is mapped to `style`. Configured in `babel.config.js`, `metro.config.js`,
  `tailwind.config.js`, `global.css`.
- **Theming in Cartora:** classes such as `bg-primary` read CSS variables
  (`rgb(var(--color-primary) / <alpha-value>)`). The root layout sets those variables per
  color scheme with `vars()` (`theme/css-vars.ts`), so one class works in light and dark.
  Opaque colors are stored as RGB channels so `bg-primary/10` works.
- **Trade-off:** familiar Tailwind workflow, ported from the prototype, at the cost of
  a Babel/Metro transform and a library between you and React Native's style system.
  We chose stable v4 (Tailwind 3) over the v5 release candidate.
- **Docs:** https://www.nativewind.dev/docs/getting-started/installation

### Exercise
Give `SimBadge` a coral background at 15% opacity. Which class would you use, and why
wouldn't the same trick work for `bg-tabbar/15`? (Hint: look at how `tailwind.config.js`
treats tokens that are already translucent.)

---

## Testing React Native components (Jest + RNTL)

- **Setup:** `jest-expo` preset mocks Expo's native modules. React Native Testing Library
  renders components without a device; in v14 `render` is async (`await render(...)`).
- **Query like a user:** `getByRole('button', { name: 'Settings' })` over `testID`. Role
  queries only find *accessible* elements, which is how the test caught `Progress` being
  invisible to VoiceOver until it got `accessible`.
- **What Jest can't see:** layout. The broken pressable row (3b) passed every test and
  only showed up in the simulator. Check visual changes on a device.
- **Native-only libraries in Jest:** Reanimated 4 needs its resolver and `setUpTests()`;
  ESM-only packages need `transformIgnorePatterns` or a CommonJS `moduleNameMapper`.
- **Run:** `npm test`, or `npm run test:watch` while editing.
- **Docs:** https://docs.expo.dev/develop/unit-testing/ ·
  https://callstack.github.io/react-native-testing-library/

## Animations on the UI thread (Reanimated)

- `useSharedValue` holds a value that lives on the UI thread; `useAnimatedStyle` maps it
  to style without re-rendering React. `withTiming` animates it.
- Use `.get()` / `.set()` instead of `.value`: the React Compiler lint rule assumes
  values aren't mutated behind its back.
- Respect Reduce Motion with `useReducedMotion()`.
- **In Cartora:** `components/ui/PressableScale.tsx` (press feedback for rows and chips).

### Exercise
Add a `disabled` look to `Chip`: when `onPress` is missing, lower the opacity and expose
`accessibilityState={{ disabled: true }}`. Write the test first.

---

## Money as integers, one currency at a time

- **Problem:** binary floats can't represent most decimals (`0.1 + 0.2 !== 0.3`), so
  summing prices as floats drifts and totals stop matching across screens.
- **In Cartora:** amounts are integer *minor units* (`MinorUnits` in
  `lib/domain/types.ts`): cents for USD, yen for JPY, fils for KWD.
  `formatMoney` asks `Intl` how many decimals a currency uses.
- **Rounding:** happens once, where a receipt would round: `lineTotal` for fractional
  quantities, tax and tip in the seed. Everything after that is exact integer addition.
- **Currencies:** every analytics query requires a `currency`. Adding USD and EUR needs an
  exchange rate *and a date*, which is a product decision, not arithmetic.
- **Java analogy:** like `BigDecimal` or `long cents` in a payments service, never `double`.
- **Backend (week 3):** Postgres `NUMERIC` and Python `Decimal`.

## Pure functions and reconciliation tests

- `lib/domain/analytics.ts` has no React and no device APIs, so it's fast to test and
  will be reused as the reference when the same numbers move to SQL.
- The strongest tests check *relationships*, not single values: merchant rows, category
  rows plus tax and tip, and trend points must each equal the overall total exactly.
- **Determinism:** the seed uses a seeded random generator and Fisher–Yates shuffling;
  `array.sort(() => Math.random() - 0.5)` is biased and depends on the engine's sort.

### Exercise
Add a `spendByLocation` breakdown (Costco has two locations in the seed). Write the
reconciliation test first: its rows must sum to `sumSpend` for the same query.

---

## Client state with Zustand

- **What it is:** a tiny store outside React. Components subscribe to *slices* with a
  selector, `useDataStore((s) => s.receipts)`, and re-render only when that slice changes
  (compared by reference).
- **In Cartora:** `lib/store/data-store.ts` holds the demo dataset; derived values are
  computed with `useMemo` in hooks (`lib/store/selectors.ts`), never stored, so there is
  one source of truth.
- **Selector pitfall:** returning a new object or array from a selector
  (`s => s.receipts.filter(...)`) creates a new reference every time and re-renders on
  every store change. Select the raw slice, then derive with `useMemo`.
- **Later:** server data moves to TanStack Query (week 3); Zustand keeps client-only state.
- **Spring analogy:** like a singleton bean holding state, with observers on fields.

## Async interactions in RNTL 14

- `render` and `fireEvent` both return promises; `await` them so React finishes the
  state update before you assert. Without it, `onPress` mocks still fire (synchronous)
  but the UI hasn't re-rendered, which is how the Week/Month test first failed.

### Exercise
`RestockSuggestions` returns `null` when there is nothing to suggest. Write a test that
renders it with an empty `stats` array and asserts the section title is absent.
