# Weather Now

A weather app in vanilla JavaScript. Type any city to get current conditions and a 5-day forecast. Uses the free [Open-Meteo](https://open-meteo.com/) API: no API key, no sign-up.

## Screenshots

![Forecast for Rabat](screenshots/app.png)

## Features

- City search with geocoding (handles unknown cities gracefully)
- Current temperature, feels-like, humidity and wind
- 5-day forecast with emoji weather icons (WMO code mapping)
- The API client is a separate module, covered by live smoke tests in Node

## Run

Open `index.html` in a browser (or serve the folder with any static server).

## Tests

```bash
node tests/api.test.js   # or: npm test
```

Hits the real Open-Meteo API: geocoding, error handling, forecast shape, and the WMO code map. Needs an internet connection.

## Structure

```
index.html / styles.css   # UI (dark gradient theme)
src/weatherApi.js         # Open-Meteo client (UMD: browser + Node)
src/weatherCodes.js       # WMO weather code -> label + emoji
src/app.js                # DOM rendering
tests/api.test.js         # live API smoke tests
```
