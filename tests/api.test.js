/* Live API smoke tests: node tests/api.test.js */
const assert = require("assert");
const WeatherApi = require("../src/weatherApi.js");
const WeatherCodes = require("../src/weatherCodes.js");

async function main() {
  let passed = 0;
  async function test(name, fn) {
    try {
      await fn();
      passed += 1;
      console.log("ok -", name);
    } catch (err) {
      console.error("FAIL -", name, "-", err.message);
      process.exitCode = 1;
    }
  }

  await test("geocodes a real city", async () => {
    const place = await WeatherApi.geocode("Rabat");
    assert.strictEqual(place.name, "Rabat");
    assert.ok(Math.abs(place.latitude - 34.0) < 1);
  });

  await test("rejects an unknown city", async () => {
    await assert.rejects(() => WeatherApi.geocode("zzz-not-a-city-zzz"), /not found/);
  });

  await test("returns current weather and a 5-day forecast", async () => {
    const data = await WeatherApi.forecast(34.02, -6.84);
    assert.ok(typeof data.current.temperature_2m === "number");
    assert.strictEqual(data.daily.time.length, 5);
    assert.ok(Array.isArray(data.daily.weather_code));
  });

  await test("weather code mapping covers known codes and falls back", () => {
    assert.deepStrictEqual(WeatherCodes.describe(0), ["Clear sky", "☀️"]);
    assert.deepStrictEqual(WeatherCodes.describe(95), ["Thunderstorm", "⛈️"]);
    assert.deepStrictEqual(WeatherCodes.describe(12345), ["Unknown", "❓"]);
  });

  console.log(`\n${passed} tests passed`);
}

main();
