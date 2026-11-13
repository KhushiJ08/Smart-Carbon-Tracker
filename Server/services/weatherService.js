const axios = require("axios");

const getWeatherData = async (city) => {
  const cityName = String(city || "").trim();

  if (!cityName) {
    throw new Error("City name is required");
  }

  if (!process.env.OPENWEATHER_API_KEY) {
    throw new Error("OPENWEATHER_API_KEY is missing");
  }

  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: cityName,
          appid: process.env.OPENWEATHER_API_KEY,
          units: "metric",
        },
        timeout: 15000,
      },
    );

    const data = response.data;

    return {
      city: data.name,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      weather: data.weather[0].main,
      pressure: data.main.pressure,
    };
  } catch (error) {
    console.error(
      "Weather API error:",
      error.response?.status || error.code || error.message,
      error.response?.data || "",
    );

    if (error.response?.status === 404) {
      throw new Error(`City not found: ${cityName}`);
    }

    if (error.response?.status === 401) {
      throw new Error("Invalid OpenWeather API key");
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("Weather API request timed out");
    }

    throw new Error("Unable to fetch weather data");
  }
};

module.exports = { getWeatherData };
