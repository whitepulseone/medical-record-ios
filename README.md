# Medifo mobile app

The patient app for Medifo, built with React Native and Expo SDK 58. It currently runs on sample data only and does not connect to a backend.

## Run it

```bash
npm install
npx expo start
```

Install **Expo Go** on your iPhone, connect it to the same Wi-Fi as your computer, and scan the QR code with the Camera app. If the phone can't connect, run `npx expo start --tunnel`.

Press `w` in the terminal to open the app in a browser instead. That is handy for quick checks, but judge the design on a phone.

## Check your changes

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

## See the shared components

In development, open **Profile > Component gallery** to see every shared component with sample data. Check it in all three languages after changing one. Release builds leave it out.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/app/` | Screens. Each file is a route; `(tabs)` holds the five tabs |
| `src/components/` | Shared components |
| `src/theme/` | Colours, text styles, spacing and fonts from the Kit |
| `src/i18n/` | English, Sinhala and Tamil text |
| `src/data/` | Sample data and `repository.ts`, the only place that will talk to the API |
| `src/state/` | Saved settings such as language, toasts, and the new share sheet's choices |
| `src/utils/` | Small helpers, such as the "are you sure?" box |

The Sinhala and Tamil text was machine-drafted. A native speaker needs to review it before release.
