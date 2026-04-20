# qibla_frontened

QiblaF frontend (Angular).

## Run (local)
1. Install deps: `npm install`
2. (Optional) Set API base URL in `src/environments/environment.ts` (`apiBaseUrl`)
3. Start: `npm start`

## Features scaffolded
- Qibla direction widget (bearing to Kaaba + device orientation when available)
- Nearby masjids list (calls `/api/v1/masjids/nearby`)
- Masjid details page (timings + freshness + next prayer countdown)
- Submit masjid (calls `/api/v1/submissions`)
- Admin submissions review page (calls `/api/v1/submissions`)
- Multi-language: English, Hindi, Urdu (`assets/i18n`)

## Notes
- Device compass support varies by browser/device; on iOS it typically requires HTTPS and motion/orientation permissions.
