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

### Sign-in, new accounts and the demo account

The app has its own sign-in and **Create account** pages. Both talk to Keycloak, as the website does:

- **Sign in** sends the username and password to Keycloak. That only works with a Keycloak client that allows "direct access grants": on the hosted server the app borrows the web app's client.
- **Create account** fills in Keycloak's own sign-up form for the person (`signUpWithForm` in `src/data/auth.ts`), then signs them in. The terms and the patient profile come next, as on the website. If the realm has **Verify email** on, the new account can't sign in until its email is confirmed, and the app says so. Turn it off in Keycloak (Realm settings > Login) to skip that step while testing.
- **Forgot password?** opens Keycloak's own reset page in the browser.
- **Demo account**: username `demo`, password `demo`. It opens the fictional sample records and never calls the server, so it works offline. Use it to show the app.

Before release, consider switching to Keycloak's page (`openSignIn` in `src/data/auth.ts`), so the app never handles passwords. The hosted Keycloak then needs a public client `medifo-mobile` with standard flow, PKCE S256, redirect URI `medifo://auth` and the same mappers as the `web` client. That needs a development build, because Expo Go can't open `medifo://` links.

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
