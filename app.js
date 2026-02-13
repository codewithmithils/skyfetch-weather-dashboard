const API_KEY = "99af3f08e325a22de1feb4a138ed6b63";

function WeatherApp(apiKey) {

this.apiKey = apiKey;
this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

this.searchBtn = document.getElementById("search-btn");
this.cityInput = document.getElementById("city-input");
this.weatherDisplay = document.getElementById("weather-display");

this.recentSection = document.getElementById("recent-searches-section");
this.recentContainer = document.getElementById("recent-searches-container");

this.recentSearches = [];
this.maxRecent = 5;

this.init();
}

/* ---------------- INIT ---------------- */

WeatherApp.prototype.init = function () {
this.searchBtn.addEventListener("click", this.handleSearch.bind(this));

this.cityInput.addEventListener("keypress", function (e) {
if (e.key === "Enter") this.handleSearch();
}.bind(this));

this.loadRecentSearches();
this.loadLastCity();
};

/* ---------------- SEARCH ---------------- */

WeatherApp.prototype.handleSearch = function () {
const city = this.cityInput.value.trim();
if (!city) return;

this.getWeather(city);
this.cityInput.value = "";
};

/* ---------------- WEATHER ---------------- */

WeatherApp.prototype.getWeather = async function (city) {

this.weatherDisplay.innerHTML = "Loading...";

const currentUrl = `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

try {

const [current, forecast] = await Promise.all([
axios.get(currentUrl),
axios.get(`${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`)
]);

this.displayWeather(current.data);
this.displayForecast(forecast.data);

this.saveRecentSearch(city);
localStorage.setItem("lastCity", city);

} catch {
this.weatherDisplay.innerHTML = "City not found";
}
};

/* ---------------- CURRENT WEATHER ---------------- */

WeatherApp.prototype.displayWeather = function (data) {

this.weatherDisplay.innerHTML = `
<h2>${data.name}</h2>
<h1>${Math.round(data.main.temp)}°C</h1>
<p>${data.weather[0].description}</p>
<hr>
`;
};

/* ---------------- FORECAST ---------------- */

WeatherApp.prototype.displayForecast = function (data) {

const days = data.list.filter(d => d.dt_txt.includes("12:00:00")).slice(0,5);

let html = `<h3>5 Day Forecast</h3><div class="forecast-container">`;

days.forEach(day => {

const name = new Date(day.dt * 1000).toLocaleDateString("en",{weekday:"short"});

html += `
<div class="forecast-card">
<b>${name}</b><br>
${Math.round(day.main.temp)}°C<br>
${day.weather[0].description}
</div>
`;

});

html += "</div>";

this.weatherDisplay.innerHTML += html;
};

/* ---------------- RECENT SEARCHES ---------------- */

WeatherApp.prototype.saveRecentSearch = function (city) {

city = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

const index = this.recentSearches.indexOf(city);
if (index > -1) this.recentSearches.splice(index,1);

this.recentSearches.unshift(city);

if (this.recentSearches.length > this.maxRecent) this.recentSearches.pop();

localStorage.setItem("recentSearches", JSON.stringify(this.recentSearches));

this.displayRecentSearches();
};

WeatherApp.prototype.loadRecentSearches = function () {
const saved = localStorage.getItem("recentSearches");
if (saved) this.recentSearches = JSON.parse(saved);
this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function () {

this.recentContainer.innerHTML = "";

if (this.recentSearches.length === 0) {
this.recentSection.style.display = "none";
return;
}

this.recentSection.style.display = "block";

this.recentSearches.forEach(function(city){

const btn = document.createElement("button");
btn.textContent = city;

btn.addEventListener("click", function(){
this.getWeather(city);
}.bind(this));

this.recentContainer.appendChild(btn);

}.bind(this));
};

/* ---------------- AUTO LOAD ---------------- */

WeatherApp.prototype.loadLastCity = function () {
const last = localStorage.getItem("lastCity");
if (last) this.getWeather(last);
};

/* ---------------- START APP ---------------- */

const app = new WeatherApp(API_KEY);
