// آدرس پایه دو سرویس مورد استفاده در پروژه
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
// حالت اجرا: mock برای داده نمونه و real برای سرویس واقعی
//const API_MODE = "mock";
const API_MODE = "real";
const CACHE_DURATION = 30 * 60 * 1000;

// نگاشت واحد کدهای هواشناسی به توضیح و نماد فارسی
const WEATHER_CODES = {
  0: { label: "صاف", icon: "☀️" },
  1: { label: "کمی ابری", icon: "🌤️" },
  2: { label: "کمی ابری", icon: "🌤️" },
  3: { label: "ابری", icon: "☁️" },
  45: { label: "مه", icon: "🌫️" },
  48: { label: "مه", icon: "🌫️" },
  51: { label: "نم‌نم باران", icon: "🌦️" },
  53: { label: "نم‌نم باران", icon: "🌦️" },
  55: { label: "نم‌نم باران", icon: "🌦️" },
  56: { label: "نم‌نم باران", icon: "🌦️" },
  57: { label: "نم‌نم باران", icon: "🌦️" },
  61: { label: "باران", icon: "🌧️" },
  63: { label: "باران", icon: "🌧️" },
  65: { label: "باران", icon: "🌧️" },
  66: { label: "باران", icon: "🌧️" },
  67: { label: "باران", icon: "🌧️" },
  71: { label: "برف", icon: "❄️" },
  73: { label: "برف", icon: "❄️" },
  75: { label: "برف", icon: "❄️" },
  77: { label: "برف", icon: "❄️" },
  80: { label: "رگبار باران", icon: "🌧️" },
  81: { label: "رگبار باران", icon: "🌧️" },
  82: { label: "رگبار باران", icon: "🌧️" },
  85: { label: "رگبار برف", icon: "🌨️" },
  86: { label: "رگبار برف", icon: "🌨️" },
  95: { label: "رعد و برق", icon: "⛈️" },
  96: { label: "رعد و برق", icon: "⛈️" },
  99: { label: "رعد و برق", icon: "⛈️" }
};

// نگهداری عناصر صفحه برای دسترسی ساده‌تر
const elements = {
  form: document.getElementById("search-form"),
  input: document.getElementById("city-input"),
  searchButton: document.getElementById("search-button"),
  status: document.getElementById("status-message"),
  pickerSection: document.getElementById("city-picker-section"),
  cityOptions: document.getElementById("city-options"),
  weatherSection: document.getElementById("weather-section"),
  currentCard: document.getElementById("current-card"),
  currentCity: document.getElementById("current-city"),
  currentCountry: document.getElementById("current-country"),
  currentIcon: document.getElementById("current-icon"),
  currentDescription: document.getElementById("current-description"),
  currentTemperature: document.getElementById("current-temperature"),
  temperatureUnit: document.getElementById("temperature-unit"),
  feelsTemperature: document.getElementById("feels-temperature"),
  feelsUnit: document.getElementById("feels-unit"),
  humidity: document.getElementById("humidity-value"),
  wind: document.getElementById("wind-value"),
  forecastGrid: document.getElementById("forecast-grid"),
  dataNote: document.getElementById("data-source-note"),
  unitToggle: document.getElementById("unit-toggle"),
  recentSection: document.getElementById("recent-section"),
  recentCities: document.getElementById("recent-cities")
};

let selectedWeather = null;
let selectedCity = null;
let isFahrenheit = localStorage.getItem("weather_temperature_unit") === "fahrenheit";

// هنگام شروع، واحد دما و فهرست شهرهای اخیر را بازیابی می‌کنیم
updateUnitButton();
renderRecentCities();

// دریافت فرم بدون بارگذاری مجدد صفحه
elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const cityName = elements.input.value.trim();

  if (!cityName) {
    showMessage("لطفاً نام یک شهر را وارد کنید.", "error");
    elements.input.focus();
    return;
  }

  await searchCity(cityName);
});

// تغییر واحد دما بدون ارسال درخواست جدید به API
elements.unitToggle.addEventListener("click", () => {
  isFahrenheit = !isFahrenheit;
  localStorage.setItem("weather_temperature_unit", isFahrenheit ? "fahrenheit" : "celsius");
  updateUnitButton();

  if (selectedWeather && selectedCity) {
    renderWeather(selectedCity, selectedWeather.data, selectedWeather.source, selectedWeather.ageMinutes);
  }
});

// نمایش پیام درون صفحه؛ استفاده از alert ممنوع است
function showMessage(message, type = "") {
  elements.status.textContent = message;
  elements.status.className = `status-message ${type}`;
}

// فعال یا غیرفعال کردن دکمه جستجو هنگام انتظار
function setLoading(isLoading) {
  elements.searchButton.disabled = isLoading;
  elements.searchButton.textContent = isLoading ? "در حال دریافت..." : "جستجوی شهر";
}

// تبدیل امن مقدار دما برای نمایش در واحد انتخاب‌شده
function convertTemperature(value) {
  return isFahrenheit ? (value * 9 / 5) + 32 : value;
}

// قالب‌بندی عدد و افزودن رقم اعشار مناسب
function formatNumber(value, digits = 0) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

// تنظیم متن دکمه تغییر واحد دما
function updateUnitButton() {
  elements.unitToggle.textContent = isFahrenheit ? "نمایش با °C" : "نمایش با °F";
}

// جستجوی شهر با API اول و مدیریت حالت نبودن نتایج
async function searchCity(cityName) {
  setLoading(true);
  showMessage("در حال جستجوی شهر...");
  elements.pickerSection.classList.add("hidden");
   // مخفی کردن اطلاعات آب‌وهوای شهر قبلی هنگام جستجوی شهر جدید
  elements.weatherSection.classList.add("hidden");

  try {
    const params = new URLSearchParams({
      name: cityName,
      count: "5",
      language: "fa",
      format: "json"
    });

    const response = await fetch(`${GEOCODING_URL}?${params}`);
    if (!response.ok) throw new Error("دریافت فهرست شهرها ناموفق بود.");

    const result = await response.json();

    // نبودن results خطای HTTP نیست و باید جداگانه بررسی شود
    if (!result.results || result.results.length === 0) {
      showMessage("شهری با این نام پیدا نشد. نام شهر را بررسی کنید.", "error");
      elements.weatherSection.classList.add("hidden");
      return;
    }

    if (result.results.length === 1) {
      await selectCity(result.results[0]);
    } else {
      renderCityOptions(result.results);
      showMessage("چند شهر با این نام پیدا شد؛ یکی را انتخاب کنید.", "success");
    }
  } catch (error) {
    console.error(error);
    showMessage("ارتباط با سرویس جستجوی شهر برقرار نشد. اتصال اینترنت را بررسی کنید.", "error");
  } finally {
    setLoading(false);
  }
}

// ساخت گزینه‌های شهر با نام، استان و کشور
function renderCityOptions(cities) {
  elements.cityOptions.replaceChildren();

  cities.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-option";

    const name = document.createElement("strong");
    name.textContent = city.name || "نامشخص";

    const details = document.createElement("span");
    details.textContent = [city.admin1, city.country].filter(Boolean).join("، ");

    button.append(name, details);
    button.addEventListener("click", () => selectCity(city));
    elements.cityOptions.appendChild(button);
  });

  elements.pickerSection.classList.remove("hidden");
}

// انتخاب شهر و دریافت داده‌های آب‌وهوا
async function selectCity(city) {
  selectedCity = city;
  elements.pickerSection.classList.add("hidden");
  setLoading(true);

  try {
    const weatherResult = await getWeather(city);
    selectedWeather = weatherResult;
    renderWeather(city, weatherResult.data, weatherResult.source, weatherResult.ageMinutes);
    saveRecentCity(city);
    renderRecentCities();

    const sourceText = weatherResult.source === "cache"
      ? `داده از حافظه موقت دریافت شد؛ حدود ${formatNumber(weatherResult.ageMinutes)} دقیقه پیش ذخیره شده است.`
      : weatherResult.source === "stale"
        ? "ارتباط با سرویس برقرار نشد؛ داده قدیمی ذخیره‌شده نمایش داده می‌شود."
        : "اطلاعات به‌تازگی از سرویس Open-Meteo دریافت شده است.";

    showMessage(sourceText, weatherResult.source === "stale" ? "error" : "success");
  } catch (error) {
    console.error(error);
    showMessage("دریافت اطلاعات آب‌وهوا ناموفق بود. لطفاً دوباره تلاش کنید.", "error");
    elements.weatherSection.classList.add("hidden");
  } finally {
    setLoading(false);
  }
}

// ساخت کلید حافظه از مختصات، نه از نام تایپ‌شده شهر
function getCacheKey(city) {
  return `weather_${Number(city.latitude).toFixed(4)}_${Number(city.longitude).toFixed(4)}`;
}

// خواندن داده ذخیره‌شده از localStorage
function readCache(city) {
  try {
    const raw = localStorage.getItem(getCacheKey(city));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// دریافت وضعیت هوا با بررسی اعتبار حافظه سی‌دقیقه‌ای
async function getWeather(city) {
  const cached = readCache(city);
  const now = Date.now();

  if (cached && cached.savedAt && cached.data) {
    const age = now - cached.savedAt;

    if (age < CACHE_DURATION) {
      return {
        data: cached.data,
        source: "cache",
        ageMinutes: Math.max(0, Math.floor(age / 60000))
      };
    }
  }

  try {
    const params = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "7"
    });

    const response = await fetch(`${FORECAST_URL}?${params}`);
    if (!response.ok) throw new Error("دریافت اطلاعات هوا ناموفق بود.");

    const data = await response.json();
    if (!data.current || !data.daily) {
      throw new Error("ساختار پاسخ سرویس کامل نیست.");
    }

    // پاسخ و زمان دریافت آن با کلید مبتنی بر مختصات ذخیره می‌شود
  try {  
    localStorage.setItem(getCacheKey(city), JSON.stringify({
      savedAt: now,
      data
    }));
  } catch (storageError) {
  // خطای ذخیره‌سازی نباید دریافت موفق اطلاعات از API را ناموفق کند
  }
    return { data, source: "network", ageMinutes: 0 };
  } catch (error) {
    // اگر شبکه قطع شد، در صورت وجود داده قدیمی همان را نمایش می‌دهیم
    if (cached && cached.data) {
      return {
        data: cached.data,
        source: "stale",
        ageMinutes: Math.floor((now - cached.savedAt) / 60000)
      };
    }
    throw error;
  }
}

// بازگرداندن توضیح و نماد هوا از نگاشت واحد کدهای هواشناسی
function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { label: "نامشخص", icon: "❔" };
}

// نمایش کارت وضعیت فعلی و پیش‌بینی هفت‌روزه
function renderWeather(city, data, source, ageMinutes) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);
  const unit = isFahrenheit ? "°F" : "°C";

  elements.currentCity.textContent = city.name || "نامشخص";
  elements.currentCountry.textContent = city.country || "";
  elements.currentIcon.textContent = info.icon;
  elements.currentDescription.textContent = info.label;
  elements.currentTemperature.textContent = formatNumber(convertTemperature(current.temperature_2m), 1);
  elements.temperatureUnit.textContent = unit;
  elements.feelsTemperature.textContent = formatNumber(convertTemperature(current.apparent_temperature), 1);
  elements.feelsUnit.textContent = unit;
  elements.humidity.textContent = `${formatNumber(current.relative_humidity_2m)}٪`;
  elements.wind.textContent = `${formatNumber(data.current.wind_speed_10m, 1)} ${data.current_units.wind_speed_10m || "km/h"}`;

  // فقط کلاس CSS تغییر می‌کند؛ رنگ کارت در JavaScript تنظیم نمی‌شود
  elements.currentCard.classList.toggle("day-mode", current.is_day === 1);
  elements.currentCard.classList.toggle("night-mode", current.is_day === 0);
 // elements.currentCard.classList.add("night-mode");
 // elements.currentCard.classList.remove("day-mode");

  renderForecast(data.daily);
  elements.weatherSection.classList.remove("hidden");

  if (source === "cache") {
    elements.dataNote.textContent = `منبع داده: حافظه موقت — ${ageMinutes} دقیقه پیش`;
  } else if (source === "stale") {
    elements.dataNote.textContent = `منبع داده: حافظه موقت قدیمی — ${ageMinutes} دقیقه پیش`;
  } else {
    elements.dataNote.textContent = "منبع داده: Open-Meteo";
  }
}

// ساخت هفت کارت پیش‌بینی از آرایه‌های هم‌اندازه daily
function renderForecast(daily) {
  elements.forecastGrid.replaceChildren();

  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);
    const dayName = index === 0
      ? "امروز"
      : new Date(`${date}T12:00:00`).toLocaleDateString("fa-IR", { weekday: "long" });

    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("span");
    day.className = "forecast-day";
    day.textContent = dayName;

    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.textContent = info.icon;
    icon.setAttribute("aria-label", info.label);

    const description = document.createElement("span");
    description.className = "forecast-description";
    description.textContent = info.label;

    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temperatures";

    const max = document.createElement("span");
    max.textContent = `${formatNumber(convertTemperature(daily.temperature_2m_max[index]), 0)}°`;

    const min = document.createElement("span");
    min.className = "forecast-min";
    min.textContent = `${formatNumber(convertTemperature(daily.temperature_2m_min[index]), 0)}°`;

    temperatures.append(max, min);

    const rain = document.createElement("p");
    rain.className = "forecast-rain";
    rain.textContent = `💧 ${formatNumber(daily.precipitation_probability_max[index] ?? 0)}٪`;

    card.append(day, icon, description, temperatures, rain);
    elements.forecastGrid.appendChild(card);
  });
}

// نگهداری پنج شهر اخیر در حافظه مرورگر
function saveRecentCity(city) {
  let recent = getRecentCities();
  const identity = getCacheKey(city);
  recent = recent.filter((item) => getCacheKey(item) !== identity);
  recent.unshift({
    name: city.name,
    country: city.country || "",
    admin1: city.admin1 || "",
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || "auto"
  });

  localStorage.setItem("weather_recent_cities", JSON.stringify(recent.slice(0, 5)));
}

// خواندن فهرست شهرهای اخیر با مدیریت داده خراب
function getRecentCities() {
  try {
    return JSON.parse(localStorage.getItem("weather_recent_cities")) || [];
  } catch {
    return [];
  }
}

// نمایش دکمه‌های شهرهای اخیر؛ انتخاب آن‌ها API جستجوی شهر را اجرا نمی‌کند
function renderRecentCities() {
  const recent = getRecentCities();
  elements.recentCities.replaceChildren();
  elements.recentSection.classList.toggle("hidden", recent.length === 0);

  recent.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-city-button";
    button.textContent = city.name;

    button.addEventListener("click", () => selectCity(city));
    elements.recentCities.appendChild(button);
  });
}
