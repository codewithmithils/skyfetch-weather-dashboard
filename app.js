const API_KEY = "99af3f08e325a22de1feb4a138ed6b63";

function WeatherApp(apiKey) {
    this.apiKey = apiKey;

    this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
    this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

    this.searchBtn = document.getElementById("search-btn");
    this.cityInput = document.getElementById("city-input");
    this.weatherDisplay = document.getElementById("weather-display");

    this.init();
}

/* INIT */

WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));

    this.cityInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.handleSearch();
    });

    this.showWelcome();
};

/* WELCOME */

WeatherApp.prototype.showWelcome = function () {
    this.weatherDisplay.innerHTML = `<h2>Enter city name</h2>`;
};

/* SEARCH */

WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();

    if (!city) return this.showError("Enter city");

    this.getWeather(city);
    this.cityInput.value = "";
};

/* WEATHER + FORECAST */

WeatherApp.prototype.getWeather = async function (city) {
    this.showLoading();
    this.searchBtn.disabled = true;

    const currentUrl = `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

    try {
        const [current, forecast] = await Promise.all([
            fetch(currentUrl).then(r => r.json()),
            this.getForecast(city)
        ]);

        this.displayWeather(current);
        this.displayForecast(forecast);

    } catch (err) {
        this.showError("City not found");
    } finally {
        this.searchBtn.disabled = false;
    }
};

WeatherApp.prototype.getForecast = async function (city) {
    const url = `${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;
    const res = await fetch(url);
    return res.json();
};

/* DISPLAY CURRENT */

WeatherApp.prototype.displayWeather = function (data) {
    this.weatherDisplay.innerHTML = `
        <h2>${data.name}</h2>
        <h1>${Math.round(data.main.temp)}°C</h1>
        <p>${data.weather[0].description}</p>
    `;
};

/* PROCESS FORECAST */

WeatherApp.prototype.processForecastData = function (data) {
    const daily = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );
    return daily.slice(0, 5);
};

/* DISPLAY FORECAST */

WeatherApp.prototype.displayForecast = function (data) {

    const days = this.processForecastData(data);

    let html = `
        <div class="forecast-section">
        <h3>5 Day Forecast</h3>
        <div class="forecast-container">
    `;

    days.forEach(day => {

        const date = new Date(day.dt * 1000);
        const name = date.toLocaleDateString("en-US",{weekday:"short"});
        const temp = Math.round(day.main.temp);
        const desc = day.weather[0].description;
        const icon = day.weather[0].icon;

        html += `
            <div class="forecast-card">
                <h4>${name}</h4>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
                <p>${temp}°C</p>
                <small>${desc}</small>
            </div>
        `;
    });

    html += "</div></div>";

    this.weatherDisplay.innerHTML += html;
};

/* LOADING */

WeatherApp.prototype.showLoading = function () {
    this.weatherDisplay.innerHTML = `<p>Loading...</p>`;
};

/* ERROR */

WeatherApp.prototype.showError = function (msg) {
    this.weatherDisplay.innerHTML = `<p>${msg}</p>`;
};

/* CREATE APP */

const app = new WeatherApp(API_KEY);
