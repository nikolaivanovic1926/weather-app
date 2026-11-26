const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";

export async function findCity(name) {
  const res = await fetch(`${GEO}?${new URLSearchParams({ name, count: 1 })}`);
  if (!res.ok) throw new Error("Search failed");
  const data = await res.json();
  if (!data.results) return null;
  return data.results[0];
}

export async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: 5,
  });
  const res = await fetch(`${FORECAST}?${params}`);
  if (!res.ok) throw new Error("Weather failed");
  return res.json();
}

export function describe(code, isDay = 1) {
  if (code === 0) return { key: "clear", icon: isDay ? "☀️" : "🌙" };
  if (code === 1) return { key: "mostlyClear", icon: isDay ? "🌤️" : "🌙" };
  if (code === 2) return { key: "partlyCloudy", icon: "⛅" };
  if (code === 3) return { key: "overcast", icon: "☁️" };
  if (code === 45 || code === 48) return { key: "fog", icon: "🌫️" };
  if (code >= 51 && code <= 57) return { key: "drizzle", icon: "🌦️" };
  if (code >= 61 && code <= 67) return { key: "rain", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { key: "snow", icon: "❄️" };
  if (code >= 80 && code <= 82) return { key: "rainShowers", icon: "🌦️" };
  if (code === 85 || code === 86) return { key: "snowShowers", icon: "🌨️" };
  if (code >= 95) return { key: "storm", icon: "⛈️" };
  return { key: "unknown", icon: "❓" };
}

export function skyOf(code, isDay) {
  if (!isDay) return "night";
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
}