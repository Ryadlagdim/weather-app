/* Open-Meteo client: geocoding + forecast. No API key needed.
   Works in the browser (fetch) and in Node 18+ for the tests. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.WeatherApi = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

  async function geocode(city) {
    const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`geocoding failed: HTTP ${resp.status}`);
    const data = await resp.json();
    if (!data.results || data.results.length === 0) {
      throw new Error(`city not found: ${city}`);
    }
    const r = data.results[0];
    return { name: r.name, country: r.country, latitude: r.latitude, longitude: r.longitude };
  }

  async function forecast(latitude, longitude) {
    const params = new URLSearchParams({
      latitude, longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "5",
    });
    const resp = await fetch(`${FORECAST_URL}?${params}`);
    if (!resp.ok) throw new Error(`forecast failed: HTTP ${resp.status}`);
    return resp.json();
  }

  return { geocode, forecast };
});
