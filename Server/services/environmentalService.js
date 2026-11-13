const axios = require("axios");
const EnvironmentalData = require("../models/EnvironmentalData");
const { getAQIDataByCoordinates } = require("./airQualityService");

const CACHE_DURATION = 15 * 60 * 1000;
const AQI_RETRY_DELAY = 24 * 60 * 60 * 1000;

const aqiRetryAfter = new Map();

const getWeatherCondition = (weatherCode) => {
  if (weatherCode === 0) return "Clear";
  if (weatherCode <= 3) return "Cloudy";
  if (weatherCode <= 48) return "Foggy";
  if (weatherCode <= 67) return "Rain";
  if (weatherCode <= 77) return "Snow";
  if (weatherCode <= 82) return "Rain Showers";
  if (weatherCode <= 99) return "Thunderstorm";
  return "Unknown";
};

const normalizeCity = (city) =>
  String(city || "")
    .trim()
    .toLowerCase();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getLastSavedEnvironmentalData = async (city) => {
  const normalizedCity = normalizeCity(city);

  if (!normalizedCity) return null;

  return EnvironmentalData.findOne({
    city: {
      $regex: `^${escapeRegex(normalizedCity)}$`,
      $options: "i",
    },
  }).sort({ timestamp: -1 });
};

const getCachedEnvironmentalData = async (city) => {
  const latestData = await getLastSavedEnvironmentalData(city);

  if (!latestData) return null;

  const age = Date.now() - new Date(latestData.timestamp).getTime();

  if (Number.isFinite(age) && age >= 0 && age < CACHE_DURATION) {
    return latestData;
  }

  return null;
};

const fetchWeatherByCoordinates = async (latitude, longitude) => {
  const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude,
      longitude,
      current:
        "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
      timezone: "auto",
    },
    timeout: 15000,
  });

  if (!response.data.current) {
    throw new Error("Weather data is unavailable");
  }

  return response.data.current;
};

const getAirQualitySafely = async (latitude, longitude, city) => {
  const retryKey = normalizeCity(city);
  const retryTime = aqiRetryAfter.get(retryKey) || 0;

  if (Date.now() < retryTime) {
    console.log(`Skipping AQI request for ${city}; retry is deferred.`);
    return null;
  }

  try {
    return await getAQIDataByCoordinates(latitude, longitude, city);
  } catch (error) {
    console.error(`AQI unavailable for ${city}:`, error.message);

    const axios = require("axios");
    const EnvironmentalData = require("../models/EnvironmentalData");
    const { getAQIDataByCoordinates } = require("./airQualityService");

    const CACHE_DURATION = 15 * 60 * 1000;
    const AQI_RETRY_DELAY = 24 * 60 * 60 * 1000;

    const aqiRetryAfter = new Map();

    const getWeatherCondition = (weatherCode) => {
      if (weatherCode === 0) return "Clear";
      if (weatherCode <= 3) return "Cloudy";
      if (weatherCode <= 48) return "Foggy";
      if (weatherCode <= 67) return "Rain";
      if (weatherCode <= 77) return "Snow";
      if (weatherCode <= 82) return "Rain Showers";
      if (weatherCode <= 99) return "Thunderstorm";
      return "Unknown";
    };

    const normalizeCity = (city) =>
      String(city || "")
        .trim()
        .toLowerCase();

    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const getLastSavedEnvironmentalData = async (city) => {
      const normalizedCity = normalizeCity(city);

      if (!normalizedCity) return null;

      return EnvironmentalData.findOne({
        city: {
          $regex: `^${escapeRegex(normalizedCity)}$`,
          $options: "i",
        },
      }).sort({ timestamp: -1 });
    };

    const getCachedEnvironmentalData = async (city) => {
      const latestData = await getLastSavedEnvironmentalData(city);

      if (!latestData) return null;

      const age = Date.now() - new Date(latestData.timestamp).getTime();

      if (Number.isFinite(age) && age >= 0 && age < CACHE_DURATION) {
        return latestData;
      }

      return null;
    };

    const fetchWeatherByCoordinates = async (latitude, longitude) => {
      const response = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
          params: {
            latitude,
            longitude,
            current:
              "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
            timezone: "auto",
          },
          timeout: 15000,
        },
      );

      if (!response.data.current) {
        throw new Error("Weather data is unavailable");
      }

      return response.data.current;
    };

    const getAirQualitySafely = async (latitude, longitude, city) => {
      const retryKey = normalizeCity(city);
      const retryTime = aqiRetryAfter.get(retryKey) || 0;

      if (Date.now() < retryTime) {
        console.log(`Skipping AQI request for ${city}; retry is deferred.`);
        return null;
      }

      try {
        return await getAQIDataByCoordinates(latitude, longitude, city);
      } catch (error) {
        console.error(`AQI unavailable for ${city}:`, error.message);

        if (
          error.response?.status === 429 ||
          error.message.toLowerCase().includes("limit")
        ) {
          aqiRetryAfter.set(retryKey, Date.now() + AQI_RETRY_DELAY);
        }

        return null;
      }
    };

    const saveEnvironmentalRecord = async (city, latitude, longitude) => {
      const existingData = await getLastSavedEnvironmentalData(city);

      let weather = null;

      try {
        weather = await fetchWeatherByCoordinates(latitude, longitude);
      } catch (error) {
        console.error(`Weather unavailable for ${city}:`, error.message);
      }

      const airQuality = await getAirQualitySafely(latitude, longitude, city);

      if (!weather && !existingData) {
        throw new Error(`No weather data available for ${city}`);
      }

      const record = {
        city,
        temperature:
          weather?.temperature_2m ?? existingData?.temperature ?? null,
        humidity:
          weather?.relative_humidity_2m ?? existingData?.humidity ?? null,
        weather: weather
          ? getWeatherCondition(weather.weather_code)
          : (existingData?.weather ?? "Unknown"),
        timestamp: new Date(),
        AQI: airQuality?.AQI ?? existingData?.AQI ?? null,
        PM25: airQuality?.PM25 ?? existingData?.PM25 ?? null,
        PM10: airQuality?.PM10 ?? existingData?.PM10 ?? null,
      };

      return EnvironmentalData.create(record);
    };

    const updateEnvironmentalData = async (city) => {
      const requestedCity = String(city || "").trim();

      if (!requestedCity) {
        throw new Error("City name is required");
      }

      const cachedData = await getCachedEnvironmentalData(requestedCity);

      if (cachedData) {
        return cachedData;
      }

      try {
        const geoResponse = await axios.get(
          "https://geocoding-api.open-meteo.com/v1/search",
          {
            params: {
              name: requestedCity,
              count: 10,
              language: "en",
              format: "json",
            },
            timeout: 15000,
          },
        );

        const locations = geoResponse.data.results || [];

        if (!locations.length) {
          throw new Error(`City not found: ${requestedCity}`);
        }

        const requestedNormalized = normalizeCity(requestedCity);

        const location =
          locations.find(
            (item) => normalizeCity(item.name) === requestedNormalized,
          ) || locations[0];

        return await saveEnvironmentalRecord(
          location.name,
          location.latitude,
          location.longitude,
        );
      } catch (error) {
        console.error(
          `Environmental update failed for ${requestedCity}:`,
          error.message,
        );

        const existingData = await getLastSavedEnvironmentalData(requestedCity);

        if (existingData) {
          console.log(
            `Returning previously saved environmental data for ${requestedCity}.`,
          );

          return existingData;
        }

        throw error;
      }
    };

    const updateEnvironmentalDataByCoordinates = async (
      city,
      latitude,
      longitude,
    ) => {
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error("Valid latitude and longitude are required");
      }

      const detectedCity = String(city || "Current Location").trim();

      const cachedData = await getCachedEnvironmentalData(detectedCity);

      if (cachedData) {
        return cachedData;
      }

      return saveEnvironmentalRecord(detectedCity, latitude, longitude);
    };

    module.exports = {
      updateEnvironmentalData,
      updateEnvironmentalDataByCoordinates,
    };

    return null;
  }
};

const saveEnvironmentalRecord = async (city, latitude, longitude) => {
  const existingData = await getLastSavedEnvironmentalData(city);

  let weather = null;

  try {
    weather = await fetchWeatherByCoordinates(latitude, longitude);
  } catch (error) {
    console.error(`Weather unavailable for ${city}:`, error.message);
  }

  const airQuality = await getAirQualitySafely(latitude, longitude, city);

  if (!weather && !existingData) {
    throw new Error(`No weather data available for ${city}`);
  }

  const record = {
    city,
    temperature: weather?.temperature_2m ?? existingData?.temperature ?? null,
    humidity: weather?.relative_humidity_2m ?? existingData?.humidity ?? null,
    weather: weather
      ? getWeatherCondition(weather.weather_code)
      : (existingData?.weather ?? "Unknown"),
    timestamp: new Date(),
    AQI: airQuality?.AQI ?? existingData?.AQI ?? null,
    PM25: airQuality?.PM25 ?? existingData?.PM25 ?? null,
    PM10: airQuality?.PM10 ?? existingData?.PM10 ?? null,
  };

  return EnvironmentalData.create(record);
};

const updateEnvironmentalData = async (city) => {
  const requestedCity = String(city || "").trim();

  if (!requestedCity) {
    throw new Error("City name is required");
  }

  const cachedData = await getCachedEnvironmentalData(requestedCity);

  if (cachedData) {
    return cachedData;
  }

  try {
    const geoResponse = await axios.get(
      "https://geocoding-api.open-meteo.com/v1/search",
      {
        params: {
          name: requestedCity,
          count: 10,
          language: "en",
          format: "json",
        },
        timeout: 15000,
      },
    );

    const locations = geoResponse.data.results || [];

    if (!locations.length) {
      throw new Error(`City not found: ${requestedCity}`);
    }

    const requestedNormalized = normalizeCity(requestedCity);

    const location =
      locations.find(
        (item) => normalizeCity(item.name) === requestedNormalized,
      ) || locations[0];

    return await saveEnvironmentalRecord(
      location.name,
      location.latitude,
      location.longitude,
    );
  } catch (error) {
    console.error(
      `Environmental update failed for ${requestedCity}:`,
      error.message,
    );

    const existingData = await getLastSavedEnvironmentalData(requestedCity);

    if (existingData) {
      console.log(
        `Returning previously saved environmental data for ${requestedCity}.`,
      );

      return existingData;
    }

    throw error;
  }
};

const updateEnvironmentalDataByCoordinates = async (
  city,
  latitude,
  longitude,
) => {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Valid latitude and longitude are required");
  }

  const detectedCity = String(city || "Current Location").trim();

  const cachedData = await getCachedEnvironmentalData(detectedCity);

  if (cachedData) {
    return cachedData;
  }

  return saveEnvironmentalRecord(detectedCity, latitude, longitude);
};

module.exports = {
  updateEnvironmentalData,
  updateEnvironmentalDataByCoordinates,
};
