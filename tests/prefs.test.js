/* node tests/prefs.test.js */
const assert = require("assert");
const P = require("../src/prefs.js");
let passed = 0;
function test(n, f) { try { f(); passed++; console.log("ok -", n); } catch (e) { console.error("FAIL -", n, e.message); process.exitCode = 1; } }
test("celsius to fahrenheit", () => {
  assert.strictEqual(P.toDisplayTemp(0, "F"), "32°F");
  assert.strictEqual(P.toDisplayTemp(100, "F"), "212°F");
  assert.strictEqual(P.toDisplayTemp(21.6, "C"), "22°C");
  assert.strictEqual(P.toDisplayTemp(-40, "F"), "-40°F");
});
test("wind converts to mph", () => {
  assert.strictEqual(P.toDisplayWind(100, "F"), "62 mph");
  assert.strictEqual(P.toDisplayWind(10.4, "C"), "10 km/h");
});
test("favorites dedupe case-insensitively and trim", () => {
  let l = P.addFavorite([], "  Rabat ");
  l = P.addFavorite(l, "rabat");
  assert.deepStrictEqual(l, ["Rabat"]);
});
test("favorites reject empty names and enforce the cap", () => {
  assert.throws(() => P.addFavorite([], "   "), /empty/);
  let l = [];
  for (let i = 0; i < P.MAX_FAVORITES; i++) l = P.addFavorite(l, "City" + i);
  assert.throws(() => P.addFavorite(l, "One more"), /At most/);
});
test("remove is case-insensitive", () => {
  assert.deepStrictEqual(P.removeFavorite(["Rabat", "Paris"], "PARIS"), ["Rabat"]);
});
test("corrupt stored favorites fall back to empty", () => {
  assert.deepStrictEqual(P.parseFavorites("{not json"), []);
  assert.deepStrictEqual(P.parseFavorites('{"a":1}'), []);
  assert.deepStrictEqual(P.parseFavorites('["Rabat",5]'), ["Rabat"]);
});
console.log(`\n${passed} tests passed`);
