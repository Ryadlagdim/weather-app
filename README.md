# Weather Now

**Live demo:** [https://ryadlagdim.github.io/weather-app/](https://ryadlagdim.github.io/weather-app/)

A weather app in vanilla JavaScript. Type any city to get current conditions and a 5-day forecast. Uses the free [Open-Meteo](https://open-meteo.com/) API: no API key, no sign-up.

## Screenshots

![Forecast for Rabat](screenshots/app.png)

Responsive from 375px phones to wide desktops:

<img src="screenshots/mobile.png" alt="Mobile view" width="260">

## Features

- Switch between °C / km/h and °F / mph (remembered)
- Save favorite cities as one-click chips (max 8, remembered, safe if storage is blocked)
- City search with geocoding (handles unknown cities gracefully)
- Current temperature, feels-like, humidity and wind
- 5-day forecast with emoji weather icons (WMO code mapping)
- The API client is a separate module, covered by live smoke tests in Node

## Run

Open `index.html` in a browser (or serve the folder with any static server).

## Tests

```bash
npm test   # prefs tests (offline) + live API tests
```

Hits the real Open-Meteo API: geocoding, error handling, forecast shape, and the WMO code map. Needs an internet connection.

## Structure

```
index.html / styles.css   # UI (dark gradient theme)
src/weatherApi.js         # Open-Meteo client (UMD: browser + Node)
src/weatherCodes.js       # WMO weather code -> label + emoji
src/prefs.js              # units + favorites logic (tested offline)
src/app.js                # DOM rendering
tests/prefs.test.js       # offline unit tests
tests/api.test.js         # live API smoke tests
```
