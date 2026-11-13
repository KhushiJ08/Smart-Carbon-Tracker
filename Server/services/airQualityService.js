const axios = require("axios");

const getAQIData = async (city) => {
  try {
    const geoResponse = await axios.get(
      "https://geocoding-api.open-meteo.com/v1/search",
      {
        params: {
          name: city,
          count: 1,
          language: "en",
          format: "json",
        },
      },
    );

    if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
      throw new Error("City not found");
    }

    const location = geoResponse.data.results[0];

    return await getAQIDataByCoordinates(
      location.latitude,
      location.longitude,
      location.name,
    );
  } catch (error) {
    console.error("AQI Error:", error.message);
    throw error;
  }
};

const getAQIDataByCoordinates = async (
  latitude,
  longitude,
  city = "Current Location",
) => {
  try {
    const aqiResponse = await axios.get(
      "https://air-quality-api.open-meteo.com/v1/air-quality",
      {
        params: {
          latitude,
          longitude,
          current:
            "us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide",
          timezone: "auto",
        },
        timeout: 15000,
      },
    );

    const data = aqiResponse.data.current;

    if (
      !data ||
      data.us_aqi == null ||
      data.pm2_5 == null ||
      data.pm10 == null
    ) {
      throw new Error("Incomplete air quality data received");
    }

    return {
      city,
      AQI: data.us_aqi,
      PM25: data.pm2_5,
      PM10: data.pm10,
      CO: data.carbon_monoxide,
      NO2: data.nitrogen_dioxide,
      O3: data.ozone,
      SO2: data.sulphur_dioxide,
    };
  } catch (error) {
    if (error.response?.status === 429) {
      console.error("Open-Meteo daily API limit reached.");
      throw new Error(
        "Air quality API daily limit reached. Please try again later.",
      );
    }

    console.error("AQI Coordinate Error:", error.message);
    throw error;
  }
};

module.exports = {
  getAQIData,
  getAQIDataByCoordinates,
};
