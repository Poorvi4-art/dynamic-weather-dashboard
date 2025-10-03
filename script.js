// DOM elements
const weatherInfo = document.getElementById("weather-info");
const forecastInfo = document.getElementById("forecast-info");
const hourlyInfo = document.getElementById("hourly-info");
const errorMessage = document.getElementById("error-message");
const historyContainer = document.getElementById("history-container");
const searchButton = document.getElementById("search-button");
const cityInput = document.getElementById("city-input");
const unitToggle = document.getElementById("unit-toggle");
const themeToggle = document.getElementById("theme-toggle");
const currentLocationButton = document.getElementById("current-location-button");

let currentUnit = "metric";
let lastCity = "";

// Weather advice map
const WEATHER_MAP = {
    Clear: { icon: "sun", advice: "☀ Stay hydrated or take a walk!" },
    Rain: { icon: "cloud-rain", advice: "🌧 Don't forget your umbrella!" },
    Drizzle: { icon: "cloud-drizzle", advice: "🌧 Light rain—an umbrella is handy." },
    Snow: { icon: "cloud-snow", advice: "❄ Layer up and stay warm!" },
    Thunderstorm: { icon: "zap", advice: "⛈ Best to stay inside and wait it out." },
    Clouds: { icon: "cloud", advice: "☁ Enjoy the calm clouds." },
    Mist: { icon: "cloud-fog", advice: "🌁 Drive carefully, visibility may be low." },
};

// -------------------- HISTORY --------------------
function loadHistory() {
    const history = JSON.parse(localStorage.getItem("weatherHistory") || "[]");
    historyContainer.innerHTML = history.length
        ? history.map(city => `<span class="history-item" onclick="getWeather('${city}')">${city}</span>`).join('')
        : '<p class="placeholder-text">Search a city to start your history!</p>';
}

function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem("weatherHistory") || "[]");
    history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    history = history.slice(0,5);
    localStorage.setItem("weatherHistory", JSON.stringify(history));
    loadHistory();
}

// -------------------- WEATHER FETCH --------------------
async function getWeather(cityInput) {
    const city = cityInput || cityInput.value || document.getElementById("city-input").value;
    if (!city) return;

    weatherInfo.innerHTML = '<div class="loading-state">⏳ Fetching weather details...</div>';
    forecastInfo.innerHTML = "";
    hourlyInfo.innerHTML = "";
    errorMessage.textContent = "";

    try {
        lastCity = city;

        const [currentRes, forecastRes] = await Promise.all([
            fetch(`/.netlify/functions/weather?city=${encodeURIComponent(city)}&type=current`),
            fetch(`/.netlify/functions/weather?city=${encodeURIComponent(city)}&type=forecast`)
        ]);

        if (!currentRes.ok) throw new Error(`City "${city}" not found`);
        const data = await currentRes.json();
        const forecastData = await forecastRes.json();

        saveToHistory(data.name);
        displayWeather(data);
        displayForecast(forecastData.list);
        displayHourly(forecastData.list);

        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            lucide.createIcons();
        }

    } catch (err) {
        errorMessage.textContent = err.message;
    }
}

// -------------------- DISPLAY --------------------
function displayWeather(data) {
    const unitSymbol = currentUnit === "metric" ? "°C" : "°F";
    const windUnit = currentUnit === "metric" ? "m/s" : "mph";
    const condition = data.weather[0].main;
    const advice = WEATHER_MAP[condition]?.advice || "🌍 Have a great day!";

    weatherInfo.innerHTML = `
        <h3>${data.name}, ${data.sys.country}</h3>
        <div class="temp-display">${Math.round(data.main.temp)}${unitSymbol}</div>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png" alt="${data.weather[0].description}" />
        <div class="weather-details">
            <p>Feels Like: ${Math.round(data.main.feels_like)}${unitSymbol}</p>
            <p>Condition: ${data.weather[0].description}</p>
            <p>💨 Wind: ${data.wind.speed} ${windUnit}</p>
            <p>💧 Humidity: ${data.main.humidity}%</p>
        </div>
        <div class="advice">${advice}</div>
    `;
}

function displayForecast(list) {
    forecastInfo.innerHTML = "";
    const unitSymbol = currentUnit === "metric" ? "°C" : "°F";
    const dailyForecast = list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyForecast.forEach(day => {
        const date = new Date(day.dt_txt);
        const options = { weekday: "short", month: "short", day: "numeric" };
        forecastInfo.innerHTML += `
            <div class="card forecast-card">
                <h4>${date.toLocaleDateString(undefined, options)}</h4>
                <p><img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}" /></p>
                <p><strong>${Math.round(day.main.temp)}${unitSymbol}</strong></p>
            </div>
        `;
    });
}

function displayHourly(list) {
    hourlyInfo.innerHTML = "";
    const unitSymbol = currentUnit === "metric" ? "°C" : "°F";
    const today = new Date().toDateString();
    const todayHours = list.filter(item => new Date(item.dt_txt).toDateString() === today).slice(0, 8);

    todayHours.forEach(hour => {
        const dateObj = new Date(hour.dt_txt);
        const h = dateObj.getHours();
        const formattedTime = h % 12 === 0 ? '12' : h % 12;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const condition = hour.weather[0].main;
        const iconName = WEATHER_MAP[condition]?.icon || "cloud";

        hourlyInfo.innerHTML += `
            <div class="hour-card">
                <div class="time">${formattedTime}${ampm}</div>
                <i data-lucide="${iconName}"></i>
                <div class="temp">${Math.round(hour.main.temp)}${unitSymbol}</div>
                <div class="mood">${WEATHER_MAP[condition]?.advice || "🌍 Have a pleasant hour!"}</div>
            </div>
        `;
    });
}

// -------------------- EVENTS --------------------
searchButton.addEventListener("click", () => {
    const city = cityInput.value.trim();
    city ? getWeather(city) : errorMessage.textContent = "⚠️ Please enter a city name!";
});
cityInput.addEventListener("keypress", e => { if (e.key === "Enter") searchButton.click(); });

unitToggle.addEventListener("click", () => {
    currentUnit = currentUnit === "metric" ? "imperial" : "metric";
    unitToggle.textContent = currentUnit === "metric" ? "Switch to °F" : "Switch to °C";
    if (lastCity) getWeather(lastCity);
});

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

currentLocationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
        errorMessage.textContent = "Geolocation is not supported by your browser";
        return;
    }
    navigator.geolocation.getCurrentPosition(async pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
            const res = await fetch(`/.netlify/functions/weather?lat=${lat}&lon=${lon}`);
            const data = await res.json();
            cityInput.value = data.name;
            getWeather(data.name);
        } catch {
            errorMessage.textContent = "Unable to fetch location weather";
        }
    });
});

// -------------------- INIT --------------------
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
});
