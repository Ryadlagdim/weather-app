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

  function showStatus(msg, isError) {
    el.status.textContent = msg;
    el.status.style.color = isError ? "var(--danger)" : "var(--muted)";
  }

  function renderCurrent(place, data) {
    const [label, icon] = window.WeatherCodes.describe(data.current.weather_code);
    el.place.textContent = `${place.name}, ${place.country}`;
    el.icon.textContent = icon;
    el.temp.textContent = `${Math.round(data.current.temperature_2m)}°C`;
    el.desc.textContent = label;
    el.details.innerHTML = "";
    const items = [
      ["Feels like", `${Math.round(data.current.apparent_temperature)}°C`],
      ["Humidity", `${data.current.relative_humidity_2m}%`],
      ["Wind", `${Math.round(data.current.wind_speed_10m)} km/h`],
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
        `<span>${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°</span>` +
        `<small>${label}</small>`;
      el.days.appendChild(card);
    });
  }

  el.form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const city = el.input.value.trim();
    if (!city) return;
    showStatus("Loading...", false);
    try {
      const place = await window.WeatherApi.geocode(city);
      const data = await window.WeatherApi.forecast(place.latitude, place.longitude);
      renderCurrent(place, data);
      renderDays(data);
      el.current.classList.remove("hidden");
      showStatus("", false);
    } catch (err) {
      el.current.classList.add("hidden");
      showStatus(err.message, true);
    }
  });
})();
