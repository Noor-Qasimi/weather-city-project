# Weather City – Weather Forecast Application

A responsive weather web application that allows users to search for cities around the world and view current weather conditions along with a seven-day forecast.

## Features

- **City Search:** Search for cities using Persian or English names.
- **City Selection:** Choose the correct location when multiple cities have the same name.
- **Current Weather:** View the current temperature, feels-like temperature, humidity, wind speed, and weather conditions.
- **7-Day Forecast:** See daily weather conditions, maximum and minimum temperatures, and precipitation probability.
- **Temperature Units:** Switch between Celsius (°C) and Fahrenheit (°F).
- **Recent Searches:** Quickly access up to five recently selected cities.
- **Local Caching:** Store weather data in the browser for 30 minutes to reduce unnecessary API requests.
- **Offline Fallback:** Display previously cached weather data when the weather service is temporarily unavailable.
- **Responsive Design:** Use the application on desktop, tablet, and mobile screens.
- **Persian Interface:** The user interface is in Persian and supports right-to-left (RTL) layout.

## Technologies Used

- **HTML5** – Page structure and content.
- **CSS3** – Styling, layout, and responsive design.
- **JavaScript (Vanilla)** – Application logic, API requests, and dynamic content.
- **Open-Meteo Geocoding API** – Search for cities and retrieve their geographic coordinates.
- **Open-Meteo Forecast API** – Retrieve current weather information and daily forecasts.
- **Local Storage** – Save recent cities, temperature preferences, and cached weather data in the browser.
- **Google Fonts (Vazirmatn)** – Persian typography.

## APIs

This project uses the free Open-Meteo services:

- **Geocoding API:** `https://geocoding-api.open-meteo.com/v1/search`
- **Weather Forecast API:** `https://api.open-meteo.com/v1/forecast`

No API key is required for the endpoints used in this project.

## Getting Started

### Prerequisites

- A modern web browser.
- An internet connection to retrieve city and weather information.

### Run Locally

1. Clone this repository:

   ```bash
   git clone <repository-url>
   ```

2. Open the project folder:

   ```bash
   cd weather-city-project
   ```

3. Open `index.html` in your browser.

   Alternatively, use the **Live Server** extension in Visual Studio Code to run the project with a local development server.

## Project Structure

```text
weather-city-project/
├── index.html    # Main HTML page
├── style.css     # Application styles and responsive layout
├── script.js     # Weather logic, API integration, and local storage
└── README.md     # Project documentation
```

## How to Use

1. Open the application in your browser.
2. Enter a city name in Persian or English.
3. Click the search button.
4. If multiple matching cities appear, select the desired city.
5. View the current weather and the seven-day forecast.
6. Use the temperature button to switch between Celsius and Fahrenheit.
7. Select a recently searched city to view its weather again.

## Data and Caching

Weather information is retrieved from Open-Meteo. Successful responses are cached in the browser for 30 minutes. If a new request cannot be completed, the application attempts to display previously saved weather data when available.

## Author

**Implemented by:Noria Qasimi**

---

*This project was developed using HTML, CSS, and JavaScript.*
