import { DEFAULT_CITY } from "../config/env.js";

const FILLER_WORDS = /\b(weather|temperature|forecast|rain|raining|mausam|mosam|what|how|hows|is|it|the|a|an|in|of|at|for|like|today|todays|tomorrow|now|right|current|currently|please|plz|pls|tell|me|my|show|give|get|check|about|can|could|you|will|be|going|to|do|does|i|want|know|ka|ki|ke|kya|kaisa|kesa|hai|aaj|batao|hi|hello|hey)\b/gi;

export function extractCity(message) {
  const city = message
    .replace(/['’]s\b/gi, "")
    .replace(/[^\p{L}\s-]/gu, " ")
    .replace(FILLER_WORDS, " ")
    .replace(/\s+/g, " ")
    .trim();

  return city || DEFAULT_CITY;
}

function describeWeather(code) {
  if (code === 0) return "☀️ Clear sky";
  if (code <= 2) return "🌤️ Partly cloudy";
  if (code === 3) return "☁️ Cloudy";
  if (code <= 48) return "🌫️ Foggy";
  if (code <= 67) return "🌧️ Rainy";
  if (code <= 77) return "❄️ Snowy";
  if (code <= 82) return "🌦️ Rain showers";
  if (code <= 86) return "🌨️ Snow showers";
  return "⛈️ Thunderstorm";
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

export async function getWeather(city) {
  try {
    const geo = await fetchJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`
    );
    const place = geo.results?.[0];
    if (!place) {
      return `Sorry, I couldn't find "${city}". Try: "weather in Lahore".`;
    }

    const data = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
        `&forecast_days=1&timezone=auto`
    );
    const now = data.current;
    const today = data.daily;

    return [
      `📍 ${[place.name, place.country].filter(Boolean).join(", ")}`,
      `${describeWeather(now.weather_code)}, ${now.temperature_2m}°C (feels like ${now.apparent_temperature}°C)`,
      `🔼 High ${today.temperature_2m_max[0]}°C  🔽 Low ${today.temperature_2m_min[0]}°C`,
      `☔ Rain chance: ${today.precipitation_probability_max[0] ?? "N/A"}%`,
      `💧 Humidity: ${now.relative_humidity_2m}%  💨 Wind: ${now.wind_speed_10m} km/h`,
    ].join("\n");
  } catch (error) {
    console.error("Weather error:", error.message);
    return "Sorry, the weather service isn't responding. Please try again.";
  }
}