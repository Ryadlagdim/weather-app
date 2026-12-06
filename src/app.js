/* Browser glue for the weather app. */
(function () {
  "use strict";
  const el = {
    form: document.getElementById("search-form"),
    input: document.getElementById("city-input"),
    status: document.getElementById("status"),
    current: document.getElementById("current"),
    place: document.getElementById("place"),
    icon: document.getElementById("icon"),
    temp: document.getElementById("temp"),
    desc: document.getElementById("desc"),
    details: document.getElementById("details"),
    days: document.getElementById("days"),
  };

  const P = window.Prefs;
  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  let unit = store.get("weather-unit") === "F" ? "F" : "C";
  let favorites = P.parseFavorites(store.get("weather-favorites"));
  let last = null; // { place, data }

  function showStatus(msg, isError) {
    el.status.textContent = msg;
    el.status.style.color = isError ? "var(--danger)" : "var(--muted)";
  }

  function renderCurrent(place, data) {
    const [label, icon] = window.WeatherCodes.describe(data.current.weather_code);
    el.place.textContent = `${place.name}, ${place.country}`;
    el.icon.textContent = icon;
    el.temp.textContent = P.toDisplayTemp(data.current.temperature_2m, unit);
    el.desc.textContent = label;
    el.details.innerHTML = "";
    const items = [
      ["Feels like", P.toDisplayTemp(data.current.apparent_temperature, unit)],
      ["Humidity", `${data.current.relative_humidity_2m}%`],
      ["Wind", P.toDisplayWind(data.current.wind_speed_10m, unit)],
    ];
    for (const [k, v] of items) {
      const div = document.createElement("div");
      div.className = "detail";
      div.innerHTML = `<span>${String(v).replace(/[<>&]/g, "")}</span><small>${k}</small>`;
      el.details.appendChild(div);
    }
  }

  function renderDays(data) {
    el.days.innerHTML = "";
    const fmt = new Intl.DateTimeFormat("en", { weekday: "short" });
    data.daily.time.forEach((day, i) => {
      const [label, icon] = window.WeatherCodes.describe(data.daily.weather_code[i]);
      const card = document.createElement("div");
      card.className = "day";
      const name = i === 0 ? "Today" : fmt.format(new Date(day + "T12:00:00"));
      card.innerHTML =
        `<strong>${name}</strong><span class="day-icon">${icon}</span>` +
        `<span>${P.toDisplayTemp(data.daily.temperature_2m_max[i], unit).slice(0, -1)} / ${P.toDisplayTemp(data.daily.temperature_2m_min[i], unit).slice(0, -1)}</span>` +
        `<small>${label}</small>`;
      el.days.appendChild(card);
    });
  }

  const unitBtn = document.getElementById("unit-toggle");
  const favBtn = document.getElementById("fav-btn");
  const favBox = document.getElementById("favorites");

  function renderFavorites() {
    favBox.innerHTML = "";
    for (const name of favorites) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = name;
      chip.addEventListener("click", () => { el.input.value = name; search(name); });
      favBox.appendChild(chip);
    }
    if (last) {
      const saved = favorites.some((c) => c.toLowerCase() === last.place.name.toLowerCase());
      favBtn.textContent = saved ? "★ Saved" : "☆ Save";
    }
  }

  function renderAll() {
    unitBtn.textContent = "°" + unit;
    if (last) { renderCurrent(last.place, last.data); renderDays(last.data); }
    renderFavorites();
  }

  unitBtn.addEventListener("click", () => {
    unit = unit === "C" ? "F" : "C";
    store.set("weather-unit", unit);
    renderAll();
  });

  favBtn.addEventListener("click", () => {
    if (!last) return;
    try {
      const name = last.place.name;
      const saved = favorites.some((c) => c.toLowerCase() === name.toLowerCase());
      favorites = saved ? P.removeFavorite(favorites, name) : P.addFavorite(favorites, name);
      store.set("weather-favorites", JSON.stringify(favorites));
      renderFavorites();
    } catch (err) { showStatus(err.message, true); }
  });

  async function search(city) {
    showStatus("Loading...", false);
    try {
      const place = await window.WeatherApi.geocode(city);
      const data = await window.WeatherApi.forecast(place.latitude, place.longitude);
      last = { place, data };
      el.current.classList.remove("hidden");
      showStatus("", false);
      renderAll();
    } catch (err) {
      last = null;
      el.current.classList.add("hidden");
      showStatus(err.message, true);
    }
  }

  el.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = el.input.value.trim();
    if (city) search(city);
  });

  renderAll();
})();
