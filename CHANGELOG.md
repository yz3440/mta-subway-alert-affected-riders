# Changelog

## 2027-01-01

Moved the website from Next.js, Postgres, and Vercel to TanStack Router, D1, and Cloudflare Workers.

### Changed

- The website is now a TanStack Router single-page app built with Vite, replacing Next.js.
- The data is now in Cloudflare D1, replacing Postgres. All of the data is kept, with each station's hourly ridership stored as one row per day.
- The API is now a Cloudflare Worker, replacing tRPC on Vercel.
- The website is now at [mta-subway-alert-affected-riders.yufeng.place](https://mta-subway-alert-affected-riders.yufeng.place). The old `vercel.app` address no longer works.

### Added

- The URL keeps the selected date, and opening a link restores both the date and the map position.
- Page views are counted with [Plausible](https://plausible.io), which doesn't use cookies.

### Performance

- A day loads in about 0.1 to 0.7 seconds, down from 4 to 7 seconds.
- The data sent for a day is about 30 times smaller: 163 KB instead of 5.2 MB for January 10, 2024, before compression.

### Fixed

- Days with many alerts, such as September 29, 2023, failed to load.
- The weekday was one day off in US time zones.
- Station tooltips left out some alerts.
