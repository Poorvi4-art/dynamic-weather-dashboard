# Weather Dashboard

## Overview
A modern weather dashboard that:
- Fetches **current weather** and **5-day forecast** from OpenWeatherMap
- Supports **hourly timeline**, **recent searches**, and **geolocation**
- Supports **unit toggle (°C/°F)** and **dark mode**
- Fully deployed on **Netlify** with hidden API key using **Netlify Functions**

---

## Features
- **Search weather** by city
- **Use current location** for weather
- **Recent searches** stored in local storage
- **Hourly forecast timeline**
- **Daily 5-day forecast**
- **Dark/Light mode toggle**
- Responsive design for desktop and mobile

---

## Setup Instructions
1. Clone this repo:
```bash
git clone <your-repo-url>
cd weather-dashboard
Install dependencies for Netlify functions:

npm install


Create a .env file in Netlify or set environment variable:

WEATHER_API_KEY=YOUR_OPENWEATHERMAP_API_KEY


Deploy to Netlify:

Connect repo to Netlify

Set Functions directory: netlify/functions

Set Publish directory: . (root folder)

Folder Structure
netlify/functions/weather.js  # Backend function
index.html                     # Frontend HTML
style.css                      # CSS with dark/light mode
script.js                      # JS logic

Deployment

Once deployed, your dashboard is fully functional with all features, and the OpenWeatherMap API key is hidden from the client.

###  Next Steps

1. Place all your updated **CSS, JS, and HTML** files in the root directory.  
2. Push everything to **GitHub**.  
3. Connect GitHub repo to **Netlify**.  
4. Set your **WEATHER_API_KEY** as an environment variable in Netlify.  
5. Deploy.  
