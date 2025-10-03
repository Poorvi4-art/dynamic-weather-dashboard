// netlify/functions/weather.js
const fetch = require('node-fetch');

exports.handler = async function(event) {
    const API_KEY = process.env.WEATHER_API_KEY;
    const { city, type, lat, lon } = event.queryStringParameters;

    let url = "";

    if (lat && lon) {
        url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    } else if (type === "forecast") {
        url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    } else {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    }

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod && data.cod !== 200 && data.cod !== "200") {
            return { statusCode: 404, body: JSON.stringify({ error: data.message }) };
        }

        return { statusCode: 200, body: JSON.stringify(data) };
    } catch (err) {
        return { statusCode: 500, body: JSON.stringify({ error: "Unable to fetch weather data" }) };
    }
};
