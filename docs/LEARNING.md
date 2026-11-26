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
Change `PlaceholderScreen`'s pill to use the coral accent at 15% opacity. Which class
would you use, and why wouldn't the same trick work for `bg-tabbar/15`? (Hint: look at
how `tailwind.config.js` treats tokens that are already translucent.)
