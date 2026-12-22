@AGENTS.md

# Medifo project rules

- The app is called Medifo. It is for patients only; clinic screens stay on the web.
- Use the values in `src/theme`. No hard-coded colours, font sizes or font names in screens.
- Show all text with `AppText` and `t('key')`. Add every new key to `en.json`, `si.json` and `ta.json`.
- Screens get data through `repository` with `useQuery`. They never call an API or import `sample.ts`.
- Use fictional sample data only. Never store tokens or patient data in AsyncStorage, which is not encrypted.
- Order the timeline by clinical date, not upload date.
- Touch targets are at least 44 × 44 pt. Every icon-only button needs an accessibility label.
