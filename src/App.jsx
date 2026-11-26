import { useEffect, useState } from "react";
import { findCity, getWeather, describe, skyOf } from "./api/weather.js";
import { TEXT } from "./i18n.js";

export default function App() {
  const [lang, setLang] = useState("en");
  const [text, setText] = useState("");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState("");

  const t = TEXT[lang];

  async function search(name) {
    setLoading(true);
    setErrorKey("");
    try {
      const found = await findCity(name.trim());
      if (!found) {
        setErrorKey("notFound");
        return;
      }
      const data = await getWeather(found.latitude, found.longitude);
      setPlace(found);
      setWeather(data);
    } catch {
      setErrorKey("error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    search("Novi Sad");
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim()) search(text);
  }

  const now = weather
    ? describe(weather.current.weather_code, weather.current.is_day)
    : null;
  const sky = weather
    ? skyOf(weather.current.weather_code, weather.current.is_day)
    : "clear";

  return (
    <div className={`sky ${sky}`}>
      <main className="app">
        <div className="top">
          <h1>{t.title}</h1>
          <div className="lang">
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
              EN
            </button>
            <button className={lang === "sr" ? "on" : ""} onClick={() => setLang("sr")}>
              SR
            </button>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <input
            placeholder={t.placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit">{t.search}</button>
        </form>

        {errorKey && <p className="error">{t[errorKey]}</p>}
        {loading && <p className="msg">{t.loading}</p>}

        {weather && place && !loading && (
          <>
            <section className="current">
              <h2>{place.name}, {place.country}</h2>
              <div className="big">
                <span className="icon">{now.icon}</span>
                <span className="temp">{Math.round(weather.current.temperature_2m)}°C</span>
              </div>
              <p className="desc">{t.weather[now.key]}</p>
              <ul className="facts">
                <li>{t.feels} <b>{Math.round(weather.current.apparent_temperature)}°C</b></li>
                <li>{t.humidity} <b>{weather.current.relative_humidity_2m}%</b></li>
                <li>{t.wind} <b>{Math.round(weather.current.wind_speed_10m)} km/h</b></li>
              </ul>
            </section>

            <section className="days">
              {weather.daily.time.map((d, i) => {
                const info = describe(weather.daily.weather_code[i]);
                const day = new Date(d + "T12:00:00").toLocaleDateString(t.locale, {
                  weekday: "short",
                });
                return (
                  <div className="day" key={d}>
                    <span>{i === 0 ? t.today : day}</span>
                    <span className="icon">{info.icon}</span>
                    <b>{Math.round(weather.daily.temperature_2m_max[i])}°</b>
                    <span className="low">{Math.round(weather.daily.temperature_2m_min[i])}°</span>
                  </div>
                );
              })}
            </section>
          </>
        )}

        <footer className="footer">
          {t.credit}{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo.com
          </a>
        </footer>
      </main>
    </div>
  );
}