const API_KEY = "99af3f08e325a22de1feb4a138ed6b63";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

function getWeather(city) {
    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    axios.get(url)
        .then(function (response) {
            console.log("Success:", response.data);
            displayWeather(response.data);
        })
        .catch(function (error) {
            console.log("Error:", error);
            document.getElementById("weather-display").innerHTML =
                "Error loading weather";
        });
}

function displayWeather(data) {
    const city = data.name;
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description;
    const icon = data.weather[0].icon;

    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    document.getElementById("weather-display").innerHTML = `
        <h2>${city}</h2>
        <img src="${iconUrl}" alt="${desc}">
        <div class="temperature">${temp}°C</div>
        <p>${desc}</p>
    `;
}

getWeather("London");
