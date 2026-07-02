// ⚠️ Use .env in real projects (API key exposed here for demo only)
const apiKey = "3952ba225c19aba3561f40219dcfcd5a";

const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("search-btn");
const errorMsg = document.getElementById("error");
const loadingMsg = document.getElementById("loading");

searchBtn.addEventListener("click", () => getWeather());

// Enter key support
cityInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") getWeather();
});

// Main function
async function getWeather(defaultCity = null) {
    const city = defaultCity || cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name");
        return;
    }

    resetUI();
    showLoading(true);

    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        // Fetch current weather
        const weatherRes = await fetch(weatherURL);
        if (!weatherRes.ok) throw new Error("Weather API failed");
        const weatherData = await weatherRes.json();

        if (weatherData.cod != 200) {
            showError("City not found!");
            return;
        }

        // Fetch forecast
        const forecastRes = await fetch(forecastURL);
        if (!forecastRes.ok) throw new Error("Forecast API failed");
        const forecastData = await forecastRes.json();

        // --- Current Weather ---
        document.getElementById("city-name").textContent = weatherData.name;
        document.getElementById("temperature").textContent = `🌡️ ${weatherData.main.temp}°C`;
        document.getElementById("description").textContent = weatherData.weather[0].description;
        document.getElementById("humidity").textContent = `💧 Humidity: ${weatherData.main.humidity}%`;

        // Convert m/s → km/h
        const windSpeed = (weatherData.wind.speed * 3.6).toFixed(1);
        document.getElementById("wind").textContent = `🌬️ Wind: ${windSpeed} km/h`;

        // Icon
        const iconCode = weatherData.weather[0].icon;
        const icon = document.getElementById("weather-icon");
        icon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        setWeatherAnimation(iconCode);

        document.getElementById("weather-box").classList.remove("hidden");

        // --- Forecast ---
        if (!forecastData.list) {
            showError("Forecast not available");
            return;
        }

        const forecastContainer = document.getElementById("forecast");
        forecastContainer.innerHTML = "";

        const dailyData = forecastData.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        dailyData.forEach(day => {
            const date = new Date(day.dt_txt)
                .toDateString()
                .substring(0, 10);

            const dayDiv = document.createElement("div");
            dayDiv.classList.add("day");

            dayDiv.innerHTML = `
                <h4>${date}</h4>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <p>${day.main.temp}°C</p>
                <p>${day.weather[0].description}</p>
            `;

            forecastContainer.appendChild(dayDiv);
        });

        document.querySelector(".forecast-title").classList.remove("hidden");
        forecastContainer.classList.remove("hidden");

    } catch (error) {
        console.error(error);
        showError("Error fetching weather data");
    } finally {
        showLoading(false);
    }
}

// --- Helper Functions ---

function showError(message) {
    if (message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove("hidden");
    } else {
        errorMsg.classList.add("hidden");
    }
}

function showLoading(show) {
    if (show) {
        loadingMsg.classList.remove("hidden");
    } else {
        loadingMsg.classList.add("hidden");
    }
}

function resetUI() {
    showError("");
    document.getElementById("weather-box").classList.add("hidden");
    document.getElementById("forecast").classList.add("hidden");
    document.querySelector(".forecast-title").classList.add("hidden");
}

// --- Weather Animation ---
function setWeatherAnimation(iconCode) {
    const icon = document.getElementById("weather-icon");

    icon.classList.remove("sun", "cloud", "rain", "snow");

    if (iconCode.includes("01")) {
        icon.classList.add("sun");
    } else if (
        iconCode.includes("02") ||
        iconCode.includes("03") ||
        iconCode.includes("04")
    ) {
        icon.classList.add("cloud");
    } else if (
        iconCode.includes("09") ||
        iconCode.includes("10")
    ) {
        icon.classList.add("rain");
    } else if (iconCode.includes("13")) {
        icon.classList.add("snow");
    }
}

// 🌍 Default city on load
window.onload = () => getWeather("Kanpur");