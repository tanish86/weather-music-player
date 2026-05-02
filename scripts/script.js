const cityInput = document.getElementById("searchCity");
const audio = document.getElementById("weatherAudio");
const playPauseBtn = document.getElementById("playPauseBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const vinylRecord = document.getElementById("vinylRecord");
const vinylCover = document.getElementById("vinylCover");

const API_KEY = "5002ff2b0cdb76330b1e235d0dd634dc"; // Default from original code

// Music streams mapping based on weather conditions
const streamMapping = {
  Clear: { url: "https://streams.ilovemusic.de/iloveradio1.mp3", vibe: "Upbeat Pop", color: "#ff9966", cover: "media/day1.jpg" },
  Clouds: { url: "https://streams.ilovemusic.de/iloveradio17.mp3", vibe: "Chillhop", color: "#6a82fb", cover: "media/cloudy1.jpg" },
  Rain: { url: "https://lofi.stream.laut.fm/lofi", vibe: "Rainy Lofi", color: "#4b6cb7", cover: "media/rainy1.jpg" },
  Drizzle: { url: "https://lofi.stream.laut.fm/lofi", vibe: "Drizzle Lofi", color: "#4b6cb7", cover: "media/rainy2.jpg" },
  Thunderstorm: { url: "https://lofi.stream.laut.fm/lofi", vibe: "Stormy Lofi", color: "#141e30", cover: "media/rainy3.jpg" },
  Snow: { url: "https://strm112.1.fm/otto_mobile_mp3", vibe: "Classical", color: "#e0eafc", cover: "media/day5.jpg" },
  Mist: { url: "https://streams.ilovemusic.de/iloveradio17.mp3", vibe: "Ambient", color: "#757f9a", cover: "media/cloudy2.jpg" },
  Fog: { url: "https://streams.ilovemusic.de/iloveradio17.mp3", vibe: "Ambient", color: "#757f9a", cover: "media/cloudy3.jpg" },
  Default: { url: "https://streams.ilovemusic.de/iloveradio1.mp3", vibe: "Good Vibes", color: "#ff9966", cover: "media/day1.jpg" }
};

let isPlaying = false;

// Play/Pause button logic
playPauseBtn.addEventListener("click", () => {
  if (audio.src) {
    if (isPlaying) {
      audio.pause();
      updatePlayState(false);
    } else {
      audio.play().then(() => {
        updatePlayState(true);
      }).catch(err => {
        console.error("Manual playback failed:", err);
      });
    }
  }
});

function updatePlayState(playing) {
  isPlaying = playing;
  if (playing) {
    playIcon.style.display = "none";
    pauseIcon.style.display = "block";
    vinylRecord.classList.add("playing");
  } else {
    playIcon.style.display = "block";
    pauseIcon.style.display = "none";
    vinylRecord.classList.remove("playing");
  }
}

cityInput.addEventListener("keyup", function (event) {
  if (event.key === "Enter") {
    var cityInputValue = cityInput.value;
    if (cityInputValue != "") {
      fetchWeather(cityInputValue);
    }
  }
});

async function fetchWeather(city) {
  document.getElementById("nowPlaying").innerHTML = "Tuning in...";
  document.getElementById("locationName").innerHTML = "...";
  
  var apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    var response = await fetch(apiUrl);
    var data = await response.json();

    if (data.cod == 200) {
      var location = data.name;
      var weatherCondition = data.weather[0].main;
      var temperature = Math.round(data.main.temp);
      var windSpeed = data.wind.speed;
      var humidity = data.main.humidity;

      // Map to Music Player UI
      let streamData = streamMapping[weatherCondition] || streamMapping["Default"];
      
      document.getElementById("nowPlaying").innerHTML = `Now Playing: ${streamData.vibe}`;
      document.getElementById("locationName").innerHTML = `Artist: ${location}`;
      
      // Update stats
      document.getElementById("temperatureValue").innerHTML = `${temperature}°C`;
      document.getElementById("weatherType").innerHTML = weatherCondition;
      document.getElementById("windSpeedValue").innerHTML = `${windSpeed} km/h`;
      document.getElementById("humidityValue").innerHTML = `${humidity}%`;
      
      // Update vinyl cover and background glow
      vinylCover.style.backgroundImage = `url('${streamData.cover}')`;
      document.body.style.backgroundImage = `radial-gradient(circle at center, ${streamData.color}22 0%, #0d0f12 100%)`;
      
      // Handle Audio
      audio.src = streamData.url;
      playPauseBtn.disabled = false;
      
      audio.play().then(() => {
        updatePlayState(true);
      }).catch(err => {
        console.warn("Autoplay blocked. User must interact.", err);
        updatePlayState(false);
      });

      fetchForecast(city);
    } else {
      document.getElementById("nowPlaying").innerHTML = "Track Not Found";
      document.getElementById("locationName").innerHTML = "Check city name";
      audio.pause();
      updatePlayState(false);
      playPauseBtn.disabled = true;
    }
  } catch (err) {
    console.error("Error fetching weather:", err);
  }
}

function fetchForecast(city) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}`)
    .then(response => response.json())
    .then(data => {
      const forecastContainer = document.getElementById('forecast-container');
      const forecastWrapper = document.getElementById('forecastContainerWrapper');
      
      forecastContainer.innerHTML = '';
      forecastWrapper.style.display = 'block';

      const dailyForecasts = {};
      data.list.forEach(entry => {
        const dateTime = new Date(entry.dt * 1000);
        const date = dateTime.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = {
            date: date,
            icon: `https://openweathermap.org/img/w/${entry.weather[0].icon}.png`,
            maxTemp: -Infinity,
            minTemp: Infinity,
            weatherType: entry.weather[0].main
          };
        }

        if (entry.main.temp_max > dailyForecasts[date].maxTemp) {
          dailyForecasts[date].maxTemp = entry.main.temp_max;
        }
        if (entry.main.temp_min < dailyForecasts[date].minTemp) {
          dailyForecasts[date].minTemp = entry.main.temp_min;
        }
      });

      Object.values(dailyForecasts).forEach(day => {
        const forecastCard = document.createElement('div');
        forecastCard.classList.add('daily-forecast-card');

        forecastCard.innerHTML = `
          <p class="daily-forecast-date">${day.date}</p>
          <img class="imgs-as-icons" src="${day.icon}">
          <div class="max-min-temperature-daily-forecast">
            <span class="max-daily-forecast">${Math.round(day.maxTemp - 273.15)}°C</span>
            <span class="min-daily-forecast">${Math.round(day.minTemp - 273.15)}°C</span>
          </div>
          <p class="weather-type-daily-forecast">${day.weatherType}</p>
        `;
        forecastContainer.appendChild(forecastCard);
      });
    })
    .catch(error => console.error('Error fetching forecast:', error));
}