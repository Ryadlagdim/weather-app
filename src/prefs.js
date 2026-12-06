/* Units and favorite cities: pure logic, testable in Node. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Prefs = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const MAX_FAVORITES = 8;

  function toDisplayTemp(celsius, unit) {
    const v = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
    return `${Math.round(v)}°${unit === "F" ? "F" : "C"}`;
  }

  function toDisplayWind(kmh, unit) {
    return unit === "F" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;
  }

  function addFavorite(list, name) {
    const clean = String(name || "").trim().slice(0, 60);
    if (!clean) throw new Error("City name must not be empty");
    const exists = list.some((c) => c.toLowerCase() === clean.toLowerCase());
    if (exists) return [...list];
    if (list.length >= MAX_FAVORITES) throw new Error(`At most ${MAX_FAVORITES} favorites`);
    return [...list, clean];
  }

  function removeFavorite(list, name) {
    return list.filter((c) => c.toLowerCase() !== String(name).toLowerCase());
  }

  function parseFavorites(json) {
    try {
      const v = JSON.parse(json || "[]");
      return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX_FAVORITES) : [];
    } catch (e) {
      return [];
    }
  }

  return { toDisplayTemp, toDisplayWind, addFavorite, removeFavorite, parseFavorites, MAX_FAVORITES };
});
