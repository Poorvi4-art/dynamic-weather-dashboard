// --- DOM ELEMENTS ---
const searchButton = document.getElementById("search-button");
const cityInput = document.getElementById("city-input");
const errorMessage = document.getElementById("error-message");
const unitToggle = document.getElementById("unit-toggle");
const themeToggle = document.getElementById("theme-toggle");
const currentLocationButton = document.getElementById("current-location-button");

const homePage = document.getElementById("location-home");
const resultsPage = document.getElementById("results-page");
const historyContainer = document.getElementById("history-container");
const weatherInfo = document.getElementById("weather-info");
const forecastInfo = document.getElementById("forecast-info");
const hourlyInfo = document.getElementById("hourly-info");

let currentUnit = "metric"; // metric or imperial
let lastCity = null;

// --- WEATHER MAP & UTILITY FUNCTIONS ---
const APP_CONFIG = {
    MAX_HISTORY: 5,
    WEATHER_MAP: [
        { main: "Clear", icon: "sun", advice: "☀ Stay hydrated!" },
        { main: "Rain", icon: "cloud-rain", advice: "🌧 Don't forget your umbrella!" },
        { main: "Drizzle", icon: "cloud-drizzle", advice: "🌧 Light rain—carry an umbrella." },
        { main: "Snow", icon: "cloud-snow", advice: "❄ Stay warm!" },
        { main: "Thunderstorm", icon: "zap", advice: "⛈ Stay indoors!" },
        { main: "Clouds", icon: "cloud", advice: "☁ Cloudy skies." },
        { main: "Mist", icon: "cloud-fog", advice: "🌁 Drive carefully." },
        { main: "Fog", icon: "cloud-fog", advice: "🌁 Drive carefully." },
        { main: "Smoke", icon: "cloud-fog", advice: "⚠️ Air may be polluted." }
    ],
    getWeatherData: (condition) => APP_CONFIG.WEATHER_MAP.find(w => condition.includes(w.main)) || { main: "Unknown", icon: "cloud", advice: "🌍 Have a great day!" },
};

function showPage(pageId) {
    if (pageId === 'results') {
        homePage.classList.add('hidden');
        resultsPage.classList.remove('hidden');
    } else {
        resultsPage.classList.add('hidden');
        homePage.classList.remove('hidden');
        renderHistory();
    }
}

function getUnitSymbol() { return currentUnit === "metric" ? "°C" : "°F"; }
function getWindUnit() { return currentUnit === "metric" ? "m/s" : "mph"; }
function mapLucideIcon(condition) { return APP_CONFIG.getWeatherData(condition).icon; }

// --- HISTORY MANAGEMENT ---
function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');
    history = history.filter(item => item.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    history = history.slice(0, APP_CONFIG.MAX_HISTORY);
    localStorage.setItem('weatherHistory', JSON.stringify(history));
}

function renderHistory() {
    let history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');
    historyContainer.innerHTML = '';
    if (history.length === 0) {
        historyContainer.innerHTML = '<p class="placeholder-text">Search a city to start your history!</p>';
        return;
    }
    history.forEach(city => {
        const item = document.createElement('span');
        item.classList.add('history-item');
        item.textContent = city;
        item.addEventListener('click', () => {
            cityInput.value = city;
            getWeather(city);
        });
        historyContainer.appendChild(item);
    });
}

// --- FETCH WEATHER FROM NETLIFY FUNCTION ---
async function getWeather(city) {
    if (!city) return;
    weatherInfo.innerHTML = '<div class="loading-state">⏳ Fetching weather details...</div>';
    forecastInfo.innerHTML = "";
    hourlyInfo.innerHTML = "";
    errorMessage.textContent = "";
    showPage('results');

    lastCity = city;

    try {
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
        showPage('home');
    }
}

// --- GEOLOCATION ---
currentLocationButton.addEventListener('click', () => {
    errorMessage.textContent = "Locating you...";
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => getWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
            () => { errorMessage.textContent = "⚠️ Geolocation failed. Enter a city."; showPage('home'); }
        );
    } else {
        errorMessage.textContent = "⚠️ Geolocation not supported.";
        showPage('home');
    }
});

async function getWeatherByCoords(lat, lon) {
    weatherInfo.innerHTML = '<div class="loading-state">⏳ Loading weather data...</div>';
    showPage('results');
    try {
        const url = `/.netlify/functions/weather?lat=${lat}&lon=${lon}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Could not fetch location weather.");
        const data = await res.json();
        cityInput.value = data.name;
        getWeather(data.name);
    } catch (err) {
        errorMessage.textContent = err.message;
        showPage('home');
    }
}

// --- DISPLAY FUNCTIONS ---
function displayWeather(data) {
    const unitSymbol = getUnitSymbol();
    const windUnit = getWindUnit();
    const condition = data.weather[0].main;
    const weatherDetails = APP_CONFIG.getWeatherData(condition);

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
        <div class="advice">${weatherDetails.advice}</div>
    `;
}

function displayForecast(list) {
    forecastInfo.innerHTML = "";
    const unitSymbol = getUnitSymbol();
    const dailyForecast = list.filter(item => item.dt_txt.includes("12:00:00"));
    dailyForecast.forEach(day => {
        const date = new Date(day.dt_txt);
        const options = { weekday: "short", month: "short", day: "numeric" };
        const card = document.createElement("div");
        card.classList.add("card", "forecast-card");
        card.innerHTML = `
            <h4>${date.toLocaleDateString(undefined, options)}</h4>
            <p><img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}" /></p>
            <p><strong>${Math.round(day.main.temp)}${unitSymbol}</strong></p>
        `;
        forecastInfo.appendChild(card);
    });
}

function displayHourly(list) {
    hourlyInfo.innerHTML = "";
    const unitSymbol = getUnitSymbol();
    const today = new Date().toDateString();
    const todayHours = list.filter(item => new Date(item.dt_txt).toDateString() === today).slice(0, 8);

    todayHours.forEach(hour => {
        const dateObj = new Date(hour.dt_txt);
        const h = dateObj.getHours();
        const formattedTime = h % 12 === 0 ? '12' : h % 12;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const condition = hour.weather[0].main;
        const iconName = mapLucideIcon(condition);

        const card = document.createElement("div");
        card.className = "hour-card";
        card.innerHTML = `
            <div class="time">${formattedTime}${ampm}</div>
            <i data-lucide="${iconName}"></i>
            <div class="temp">${Math.round(hour.main.temp)}${unitSymbol}</div>
            <div class="mood">${weatherDetailsAdvice(condition)}</div>
        `;
        hourlyInfo.appendChild(card);
    });
}

function weatherDetailsAdvice(condition) {
    return APP_CONFIG.getWeatherData(condition).advice;
}

// --- EVENT LISTENERS ---
searchButton.addEventListener("click", () => {
    const city = cityInput.value.trim();
    city ? getWeather(city) : errorMessage.textContent = "⚠️ Please enter a city name!";
});

cityInput.addEventListener("keypress", e => {
    if (e.key === "Enter") searchButton.click();
});

unitToggle.addEventListener("click", () => {
    currentUnit = currentUnit === "metric" ? "imperial" : "metric";
    unitToggle.textContent = currentUnit === "metric" ? "Switch to °F" : "Switch to °C";
    if (lastCity) getWeather(lastCity);
});

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    showPage('home');
    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Mode";
    }
    renderHistory();
});
