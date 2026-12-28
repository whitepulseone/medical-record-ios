# Medifo mobile app

The patient app for Medifo, built with React Native and Expo SDK 58. It runs on sample data until you give it a backend.

## Run it

```bash
npm install
npx expo start
```

Install **Expo Go** on your iPhone, connect it to the same Wi-Fi as your computer, and scan the QR code with the Camera app. If the phone can't connect, run `npx expo start --tunnel`.

Press `w` in the terminal to open the app in a browser instead. That is handy for quick checks, but judge the design on a phone.

## Connect to the backend

The app talks to the API gateway from the `medical-record` repo, and to Keycloak for sign-in. Copy `.env.example` to `.env.local` and restart Expo with `npx expo start --clear`. Delete `.env.local` to go back to sample data.

- **Hosted server** (the default in `.env.example`): sign in with the same test account as the website.
- **This computer**: run `D:\WhitePulse\src\medifo-local-backend\start.ps1`, which starts the backend on the computer's Wi-Fi address so an iPhone on the same Wi-Fi can reach it, and writes `.env.local`. Sign in with a demo patient from the `medical-record` README.

### Sign-in is for testing only

The app has its own username and password form. That means the app handles the password, and it only works with a Keycloak client that allows "direct access grants": on the hosted server the app borrows the web app's client. Google sign-in, new accounts and password resets need Keycloak's own page.

Before release, switch back to Keycloak's page (`openSignIn` in `src/data/auth.ts`). The hosted Keycloak then needs a public client `medifo-mobile` with standard flow, PKCE S256, redirect URI `medifo://auth` and the same mappers as the `web` client. That needs a development build, because Expo Go can't open `medifo://` links.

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
| `src/data/` | Sample data, sign-in, and `repository.ts`, the only way screens get data. `api-repository.ts` calls the API and `mappers.ts` converts its answers |
| `src/state/` | Saved settings such as language, toasts, and the new share sheet's choices |
| `src/utils/` | Small helpers, such as the "are you sure?" box |

The Sinhala and Tamil text was machine-drafted. A native speaker needs to review it before release.
