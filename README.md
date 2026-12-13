# CK RepLog v1.4.1

Minimal monochrome, mobile-first workout memory PWA.

## Exercise library
- Uses the free RepDB exercise dataset (708 exercises) with English names, equipment, muscle groups, instructions, and flat demonstration images.
- Search is filtered by the selected workout day (Chest, Back, Legs, Biceps, Triceps, Abs; Push/Pull supported).
- Exercise data and images are fetched from RepDB on first use and cached by the service worker for later/offline use when the browser permits caching. An internet connection is needed for the first library load and any uncached images.
- Required credit: “Exercise data by RepDB (repdb.co)” is shown in Settings.
- Dataset license: https://github.com/RepDB/exercise-dataset/blob/main/LICENSE-DATA.md

## Run locally
Service workers require HTTPS or localhost. Run `python3 -m http.server 8080` in this folder and visit http://localhost:8080.

## Deploy
Upload this folder to a static HTTPS host (Netlify, Vercel, GitHub Pages, etc.). Open the deployed URL on mobile and use the browser's Add to Home Screen / Install option.

## Features
- Custom workout days and exercises.
- Searchable, day-filtered RepDB library with two-pose exercise demonstrations.
- Add/edit exercise name and weight together; no sets or reps.
- Weight changes are preserved in dated History.
- LocalStorage for workout records; JSON export and restore.
- Offline app shell and cached library data/images after first successful load.
- Saving a new workout day opens that new day.

Your workout records stay in this browser on this device. Export backups regularly.

## v1.4.1 fix
- Restored the missing Add/Edit Exercise dialog handler.
- The entry form opens immediately while RepDB loads in the background.
- Custom exercise names remain available when the RepDB service cannot be reached.
- Bumped the service-worker cache so installed copies refresh to the fixed app shell.
