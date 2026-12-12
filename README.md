# CineWave

CineWave is a cinematic movie and TV discovery MVP. It uses React/Vite, an Express API compatible with Vercel Functions, TMDB for catalog metadata, and Firebase Authentication for Google sign-in. It does not host or resolve video streams.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+
- A TMDB API Read Access Token
- A Firebase project to enable Google sign-in

## Install and configure

1. Run `npm install` in the repository root.
2. Copy `.env.example` to `.env`.
3. Set `TMDB_ACCESS_TOKEN` using the API Read Access Token from [TMDB account API settings](https://www.themoviedb.org/settings/api). The token stays on the server.
4. In Firebase Console, create a project and register a web app. Copy its API key, Auth domain, Project ID, and App ID to the `VITE_FIREBASE_*` values in `.env`.
5. In Firebase Authentication, enable Google as a sign-in provider and add your local and deployed hostnames to Authorized domains.
6. Publish `firestore.rules` if you enable Firestore access. The rules limit user documents to the signed-in owner.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `TMDB_ACCESS_TOKEN` | Server-side TMDB API Read Access Token, required for catalog/search |
| `VITE_FIREBASE_API_KEY` | Firebase web app API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project identifier; defaults to `cinewave-f0b60` |
| `VITE_FIREBASE_APP_ID` | Firebase web app identifier |
| `VITE_FIREBASE_DATABASE_URL` | Firebase Realtime Database URL; defaults to the supplied CineWave database URL |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Optional Admin SDK service-account configuration for future trusted server operations; not needed by this MVP |
| `IMDB_DATA_API_URL`, `IMDB_DATA_API_KEY` | Reserved for an authorized IMDb data integration; no IMDb ratings are fetched unless such an integration is implemented |

Never commit `.env` or service-account credentials.

## Run locally

`npm run dev` starts the API at `http://localhost:3001` and the Vite client at `http://localhost:5173`. Vite proxies `/api` requests to the local API. The API health check is `http://localhost:3001/api/health`.

For a production client build, run `npm run build`. The `start` script starts the API server for local hosting; production deployment uses the serverless function instead.

## API

- `GET /api/health`
- `GET /api/search?q=...&type=all|movie|tv|person&page=1`
- `GET /api/movies/trending|popular|top-rated|upcoming`
- `GET /api/movies/:id` (details, cast, previews, external IDs, recommendations and providers)
- `GET /api/movies/:id/credits|images|recommendations|providers`
- `GET /api/tv/popular`, `GET /api/tv/:id`
- `GET /api/people/:id`

TMDB responses are cached in memory for five minutes. Vercel instances have independent, ephemeral caches.

## Admin panel and feedback

The admin account is restricted to the verified Firebase email `matveytytarenko25@gmail.com`. Sign in with Google using that address, then open `/admin`. The login page returns users to their requested route after Google sign-in.

The panel reads page-view events and problem reports from Firestore. Visitors can submit a report from the floating feedback button; administrator replies are marked with an admin badge. The tracker stores only the page path and timestamp, without IP address or email.

Before using these features, create a Cloud Firestore database if this Firebase project does not have one yet, then publish the checked-in rules:

```sh
firebase deploy --only firestore:rules --project cinewave-f0b60
```

The rules permit public creation of constrained page-view and report documents, while only the verified admin email can read analytics and manage reports. Keep these rules deployed; the client-side admin gate is only a navigation guard.

## Deploy to Vercel

Import the repository into Vercel. The checked-in `vercel.json` builds the Vite client, routes `/api/*` to `api/index.js`, and sends other paths to the SPA entry point. Set `TMDB_ACCESS_TOKEN` and the `VITE_FIREBASE_*` values in the Vercel project environment settings for Preview and Production. Add each Vercel hostname to Firebase Authentication's Authorized domains, then redeploy. Optional Admin SDK values should only be configured if trusted server-side Firebase work is added.

## Data and provider notes

TMDB is the catalog and search source. The UI requests Russian (`ru-RU`) metadata; TMDB returns its available localized fields, with the original title preserved. Search covers titles and people and can be filtered by movies, series, or people. IMDb IDs link to official IMDb title pages when TMDB supplies an ID; IMDb ratings are not fabricated. The HDRezka adapter is explicitly unavailable because no authorized integration is configured. Watch links lead to an explanatory placeholder, not a stream. TMDB attribution and branding requirements apply; review [TMDB's terms](https://www.themoviedb.org/terms-of-use) before public launch.
