const apiKey = "YOUR_API_KEY"; // Replace with your real OpenWeatherMap API key
const weatherDiv = document.getElementById("weather");

// Load saved city or auto-location on page load
window.onload = () => {
  const savedCity = localStorage.getItem("lastCity");

  if (savedCity) {
    getWeatherByCity(savedCity);
  } else if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        getWeatherByCoords(position.coords.latitude, position.coords.longitude);
      },
      () => {
        weatherDiv.innerHTML = `<p style="color:red;">⚠️ Location access denied. Please enter a city above.</p>`;
      }
    );
  }
};

function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) {
    alert("Please enter a city name");
    return;
  }

  localStorage.setItem("lastCity", city); // Save city
  getWeatherByCity(city);
}

function getWeatherByCity(cityName) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error("City not found");
      return res.json();
    })
    .then((data) => {
      getWeatherByCoords(data.coord.lat, data.coord.lon, data.name);
    })
    .catch((err) => {
      weatherDiv.innerHTML = `<p style="color:red;">${err.message}</p>`;
    });
}

function getWeatherByCoords(lat, lon, cityName = "Your Location") {
  const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      const { current, hourly, daily } = data;
      const icon = current.weather[0].icon;

      // Current Weather
      let html = `
        <h2>${cityName}</h2>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="">
        <p><strong>Temperature:</strong> ${current.temp}°C</p>
        <p><strong>Condition:</strong> ${current.weather[0].description}</p>
        <p><strong>Humidity:</strong> ${current.humidity}%</p>
        <p><strong>Wind:</strong> ${current.wind_speed} m/s</p>

        <h3>Next 6 Hours</h3>
        <div class="hourly">
          ${hourly.slice(1, 7).map(hour => `
            <div class="hour">
              <p>${new Date(hour.dt * 1000).getHours()}:00</p>
              <img src="https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png" width="40">
              <p>${hour.temp}°C</p>
            </div>
          `).join('')}
        </div>

        <h3>7-Day Forecast</h3>
        <div class="weekly">
          ${daily.slice(1, 8).map(day => `
            <div class="day">
              <p><strong>${new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: 'short' })}</strong></p>
              <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" width="40">
              <p>${day.temp.day}°C</p>
              <p>${day.weather[0].main}</p>
            </div>
          `).join('')}
        </div>
      `;

      weatherDiv.innerHTML = html;
    });
}
