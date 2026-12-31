# International Space Station Tracker

[![CI](https://github.com/Aurous/ISSTracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Aurous/ISSTracker/actions/workflows/ci.yml)

A small React app that shows where the ISS is right now and who is currently in space.

![The tracker page: a world map with the ISS marked, and its latitude, longitude, altitude and speed](docs/tracker.jpg)

- **Tracker**: plots the live position on a world map and refreshes every five seconds.
- **People in Space**: lists everyone in orbit, their spacecraft and launch date, with photos to step through.

![The People in Space page: cards with portraits, roles and launch dates](docs/people.jpg)

## Getting started

Requires Node.js 26, or a recent 22 (22.22.2+) or 24 (24.15+) release. No API keys are needed.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the tests once |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |

## How it works

Built with React, TypeScript, Vite, Material UI and React Router, and tested with Vitest and Testing Library.

- [`src/hooks/useFetch.ts`](src/hooks/useFetch.ts) handles loading, errors, retries and polling. It never overlaps requests, pauses while the tab is hidden to respect API rate limits, and keeps the last good data when a refresh fails.
- [`src/api`](src/api) holds the API clients. The map is an equirectangular projection, so a latitude and longitude convert directly to a percentage of the image's height and width.

## Deployment

The app is a static site. [`deploy.yml`](.github/workflows/deploy.yml) publishes it to GitHub Pages and only runs when started by hand:

1. In the repository settings, open **Pages** and set the source to **GitHub Actions**.
2. In the **Actions** tab, run **Deploy to GitHub Pages**.

`npm run build:pages` builds for the `/ISSTracker/` path and copies `index.html` to `404.html`, so that links straight to a page work on GitHub Pages.

## Credits

- [Where the ISS at?](https://wheretheiss.at/w/developer): ISS position, altitude and speed
- [International Space Station APIs](https://github.com/corquaid/international-space-station-APIs) by corquaid: people in space
- [Wikimedia Commons](https://commons.wikimedia.org/): crew portraits
- [NASA Image and Video Library](https://images.nasa.gov/): additional crew photos

The original 2020 version used [Open Notify](http://open-notify.org/), which has no HTTPS endpoint, so browsers block it on an HTTPS site.

## License

[Apache License 2.0](LICENSE)
