# 🌦️ Dynamic Weather Dashboard

A **responsive weather dashboard** that provides **current weather**, **5-day forecast**, and **hourly updates**. Built with **HTML, CSS, JavaScript**, and **OpenWeatherMap API**. Features **dark mode**, **unit toggle**, **recent searches**, and **geolocation support**.

---

## 🔹 Features

- Search any city to get:
  - Current weather  
  - 5-day forecast  
  - Hourly updates  
- Switch between **°C / °F**.  
- **Dark mode / light mode** toggle.  
- **Recent search history** stored in browser.  
- **Current location weather** using geolocation.  
- Clean, modern UI with **scrollable forecast & hourly cards**.  
- Weather icons powered by **Lucide Icons**.  

---

## 🔹 Folder Structure

weather-app/
├─ index.html # Main frontend
├─ style.css # Styling with responsive design & dark mode
├─ script.js # JS for fetching, display, history & toggles
└─ netlify/
└─ functions/
└─ weather.js # Netlify serverless function for API requests

## 🔹 Environment Variables

Your **API key** is stored securely in Netlify:

- Add an environment variable in Netlify:
WEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY

- The frontend **does NOT expose your API key**.  
- Netlify Functions handle all API requests securely.

---

## 🔹 Deployment on Netlify

1. Push your project to **GitHub**.
2. Go to [Netlify](https://www.netlify.com/) → **New Site > Import from Git**.
3. Select your GitHub repository.  
4. Configure:
   - **Base directory:** leave empty or `.`
   - **Publish directory:** leave empty or `.`
   - **Functions directory:** `netlify/functions`
5. Add environment variable `WEATHER_API_KEY`.
6. Click **Deploy site**.  
7. Open the published URL to test your app.

---

## 🔹 Usage

1. Type a city name and click **Search**.  
2. View **current weather**, **forecast**, and **hourly updates**.  
3. Click **📍 My Location** to fetch local weather.  
4. Toggle units with **°C / °F**.  
5. Toggle **Dark / Light Mode**.

---

## 🔹 Dependencies

- [Lucide Icons](https://lucide.dev/) for weather icons  
- [OpenWeatherMap API](https://openweathermap.org/api) for weather data  

---

## 🔹 Notes

- Ensure `WEATHER_API_KEY` is added in Netlify settings.  
- All API requests are handled via **Netlify Functions**, keeping your key secure.  

---

## 🔹 Author

**Poorvika B.C**  
Built with ❤️ using **HTML, CSS, JS**, and **Netlify Functions**

