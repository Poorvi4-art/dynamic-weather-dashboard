const fetch = require('node-fetch');

exports.handler = async (event) => {
    const { city, type } = event.queryStringParameters;
    const API_KEY = process.env.WEATHER_API_KEY;

    let url;
    if (type === 'current') {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    } else {
        url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
    }

    try {
        const res = await fetch(url);
        const data = await res.json();
        return { statusCode: 200, body: JSON.stringify(data) };
    } catch (err) {
        return { statusCode: 500, body: JSON.stringify({ error: "Unable to fetch weather data" }) };
    }
};
