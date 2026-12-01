
const searchInput = document.querySelector(".search-bar");
const searchBtn = document.querySelector(".search-btn");
const weatherSection = document.querySelector(".weather");
const message = document.querySelector(".message");

const cityElement = document.querySelector(".city");
const dateElement = document.querySelector(".date");
const tempElement = document.querySelector(".temp");
const descriptionElement = document.querySelector(".description");
const feelsLikeElement = document.querySelector(".feels-like");
const humidityElement = document.querySelector(".humidity");
const windElement = document.querySelector(".wind");
const feelsDetailElement = document.querySelector(".feels-detail");
const weatherIcon = document.querySelector(".weather-icon");

const weatherDescriptions = {
    0: ["Clear sky", "fa-sun"],
    1: ["Mainly clear", "fa-cloud-sun"],
    2: ["Partly cloudy", "fa-cloud-sun"],
    3: ["Overcast", "fa-cloud"],
    45: ["Foggy", "fa-smog"],
    48: ["Depositing rime fog", "fa-smog"],
    51: ["Light drizzle", "fa-cloud-rain"],
    53: ["Moderate drizzle", "fa-cloud-rain"],
    55: ["Dense drizzle", "fa-cloud-showers-heavy"],
    61: ["Slight rain", "fa-cloud-rain"],
    63: ["Moderate rain", "fa-cloud-showers-heavy"],
    65: ["Heavy rain", "fa-cloud-showers-heavy"],
    71: ["Slight snowfall", "fa-snowflake"],
    73: ["Moderate snowfall", "fa-snowflake"],
    75: ["Heavy snowfall", "fa-snowflake"],
    80: ["Rain showers", "fa-cloud-showers-heavy"],
    81: ["Moderate rain showers", "fa-cloud-showers-heavy"],
    82: ["Heavy rain showers", "fa-cloud-showers-heavy"],
    95: ["Thunderstorm", "fa-cloud-bolt"],
    96: ["Thunderstorm with hail", "fa-cloud-bolt"],
    99: ["Heavy thunderstorm", "fa-cloud-bolt"]
};

function getWeatherInfo(code) {
    return weatherDescriptions[code] || ["Unknown conditions", "fa-cloud"];
}

function updateDate() {
    dateElement.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

async function checkWeather(city) {
    city = city.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        searchInput.focus();
        return;
    }

    searchBtn.disabled = true;
    message.textContent = "Searching for weather...";
    cityElement.textContent = "Loading...";
    searchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

    try {
        // Step 1: Find city coordinates
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get live weather data
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Step 3: Display weather information
        const [description, iconClass] =
            getWeatherInfo(current.weather_code);

        cityElement.textContent =
            `${location.name}, ${location.country}`;

        tempElement.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        descriptionElement.textContent = description;

        feelsLikeElement.textContent =
            `Feels like ${Math.round(current.apparent_temperature)}°C`;

        humidityElement.textContent =
            `${current.relative_humidity_2m}%`;

        windElement.textContent =
            `${Math.round(current.wind_speed_10m)} km/h`;

        feelsDetailElement.textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        // Step 4: Update weather icon
        weatherIcon.className = `fa-solid ${iconClass} weather-icon`;

        // Step 5: Update day/night theme
        document.body.classList.toggle("night", current.is_day === 0);

        updateDate();

        message.textContent =
            `Weather successfully updated for ${location.name}.`;

        weatherSection.classList.remove("loading");

    } catch (error) {
        cityElement.textContent = "Weather unavailable";
        message.textContent = error.message;
        descriptionElement.textContent = "Please try again.";
        tempElement.textContent = "--°C";
        humidityElement.textContent = "--%";
        windElement.textContent = "-- km/h";
        feelsLikeElement.textContent = "Feels like --°C";
        feelsDetailElement.textContent = "--°C";
        weatherIcon.className =
            "fa-solid fa-cloud weather-icon";
    } finally {
        searchBtn.disabled = false;
        searchBtn.innerHTML =
            '<i class="fa-solid fa-magnifying-glass"></i> Search';
    }
}

// Search button
searchBtn.addEventListener("click", () => {
    checkWeather(searchInput.value);
});

// Enter key
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        checkWeather(searchInput.value);
    }
});

// Initial date
updateDate();
