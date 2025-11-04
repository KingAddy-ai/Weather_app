const options = {
  method: "GET",
  headers: {
    "x-rapidapi-key": "917e4e5792mshaafdb3b742beebbp1add8ajsnf587e42561a7",
    "x-rapidapi-host": "meteostat.p.rapidapi.com",
  },
};

// Define DOM elements
const cityName = document.getElementById('cityName');
const temperature = document.getElementById('Temperature');
const tmin = document.getElementById('Temp_min');
const tmax = document.getElementById('Temp_max');
const feelsLike = document.getElementById('Feels_like');
const humidity = document.getElementById('Humidity');
const precipitation = document.getElementById('Precipitation');
const windSpeed = document.getElementById('Wind_speed');
const sunriseTime = document.getElementById('Sunrise_time');
const city = document.getElementById('city');
const submit = document.getElementById('submit');

// City coordinates mapping
const cityCoords = {
  "Delhi": { lat: 28.6139, lon: 77.2090 },
  "Mumbai": { lat: 19.0760, lon: 72.8777 },
  "Bangalore": { lat: 12.9716, lon: 77.5946 },
  "Pune": { lat: 18.5204, lon: 73.8567 },
  "Hyderabad": { lat: 17.3850, lon: 78.4867 },
  "Lucknow": { lat: 26.8467, lon: 80.9462 },
  "Russia": { lat: 55.7558, lon: 37.6173 } // Moscow as example
};

const geocodeCity = async (cityInput) => {
  const geocodeUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityInput)}&limit=1`;
  try {
    const response = await fetch(geocodeUrl);
    const data = await response.json();
    if (data.length > 0) {
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    } else {
      return null;
    }
  } catch (err) {
    console.error('Geocoding error:', err);
    return null;
  }
};

const getweather = async (cityInput) => {
  if (cityName) cityName.innerHTML = cityInput;
  let coords = cityCoords[cityInput];
  if (!coords) {
    coords = await geocodeCity(cityInput);
    if (!coords) {
      alert('City not found. Please try another city.');
      return;
    }
  }
  // Show loading
  if (temperature) temperature.innerHTML = 'Loading...';
  const temperatureMain = document.getElementById('Temperature_main');
  if (temperatureMain) temperatureMain.innerHTML = 'Loading...';
  if (tmin) tmin.innerHTML = 'Loading...';
  if (tmax) tmax.innerHTML = 'Loading...';
  if (feelsLike) feelsLike.innerHTML = 'Loading...';
  if (humidity) humidity.innerHTML = 'Loading...';
  const humidityMain = document.getElementById('Humidity_main');
  if (humidityMain) humidityMain.innerHTML = 'Loading...';
  if (precipitation) precipitation.innerHTML = 'Loading...';
  if (windSpeed) windSpeed.innerHTML = 'Loading...';
  const windSpeedMain = document.getElementById('Wind_speed_main');
  if (windSpeedMain) windSpeedMain.innerHTML = 'Loading...';
  if (sunriseTime) sunriseTime.innerHTML = 'Loading...';

  const today = new Date().toISOString().split('T')[0];
  const url = `https://meteostat.p.rapidapi.com/point/daily?lat=${coords.lat}&lon=${coords.lon}&start=${today}&end=${today}`; // Get current day data

  // Fetch sunrise time separately
  const sunriseUrl = `https://api.sunrise-sunset.org/json?lat=${coords.lat}&lng=${coords.lon}&formatted=0`;
  fetch(sunriseUrl)
    .then((res) => res.json())
    .then((sunriseRes) => {
      if (sunriseRes.status === 'OK') {
        const sunrise = new Date(sunriseRes.results.sunrise);
        const sunriseLocal = sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (sunriseTime) sunriseTime.innerHTML = sunriseLocal;
      } else {
        if (sunriseTime) sunriseTime.innerHTML = 'N/A';
      }
    })
    .catch((err) => {
      console.error('Error fetching sunrise data:', err);
      if (sunriseTime) sunriseTime.innerHTML = 'Error';
    });

  // Fetch real-time humidity and precipitation from Open-Meteo API
  const humidityUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&hourly=relative_humidity_2m,precipitation&forecast_days=1`;
  fetch(humidityUrl)
    .then((res) => res.json())
    .then((humidityRes) => {
      if (humidityRes.hourly && humidityRes.hourly.relative_humidity_2m && humidityRes.hourly.relative_humidity_2m.length > 0) {
        const currentHumidity = humidityRes.hourly.relative_humidity_2m[0];
        if (humidity) humidity.innerHTML = currentHumidity + '%';
        const humidityMain = document.getElementById('Humidity_main');
        if (humidityMain) humidityMain.innerHTML = currentHumidity;
      } else {
        if (humidity) humidity.innerHTML = 'N/A';
        const humidityMain = document.getElementById('Humidity_main');
        if (humidityMain) humidityMain.innerHTML = 'N/A';
      }
      if (humidityRes.hourly && humidityRes.hourly.precipitation && humidityRes.hourly.precipitation.length > 0) {
        const currentPrecipitation = humidityRes.hourly.precipitation[0];
        if (precipitation) precipitation.innerHTML = currentPrecipitation + ' mm';
        const precipitationMain = document.getElementById('Precipitation_main');
        if (precipitationMain) precipitationMain.innerHTML = currentPrecipitation;
      } else {
        if (precipitation) precipitation.innerHTML = 'N/A';
        const precipitationMain = document.getElementById('Precipitation_main');
        if (precipitationMain) precipitationMain.innerHTML = 'N/A';
      }
    })
    .catch((err) => {
      console.error('Error fetching humidity and precipitation data:', err);
      if (humidity) humidity.innerHTML = 'Error';
      const humidityMain = document.getElementById('Humidity_main');
      if (humidityMain) humidityMain.innerHTML = 'Error';
      if (precipitation) precipitation.innerHTML = 'Error';
      const precipitationMain = document.getElementById('Precipitation_main');
      if (precipitationMain) precipitationMain.innerHTML = 'Error';
    });

  fetch(url, options)
    .then((res) => res.json())
    .then((res) => {
      console.log(res);
      if (res.data && res.data.length > 0) {
        const data = res.data[0];
        if (temperature) temperature.innerHTML = data.tavg ? data.tavg + '°C' : 'N/A';
        const temperatureMain = document.getElementById('Temperature_main');
        if (temperatureMain) temperatureMain.innerHTML = data.tavg ? data.tavg : 'N/A';
        if (tmin) tmin.innerHTML = data.tmin ? data.tmin + '°C' : 'N/A';
        if (tmax) tmax.innerHTML = data.tmax ? data.tmax + '°C' : 'N/A';
        if (feelsLike) feelsLike.innerHTML = data.tavg ? data.tavg + '°C' : 'N/A'; // Using tavg as feels like
        if (humidity) humidity.innerHTML = data.rhum ? data.rhum + '%' : 'N/A';
        const humidityMain = document.getElementById('Humidity_main');
        if (humidityMain) humidityMain.innerHTML = data.rhum ? data.rhum : 'N/A';
        if (precipitation) precipitation.innerHTML = data.prcp ? data.prcp + ' mm' : 'N/A';
        if (windSpeed) windSpeed.innerHTML = data.wspd ? data.wspd + ' km/h' : 'N/A';
        const windSpeedMain = document.getElementById('Wind_speed_main');
        if (windSpeedMain) windSpeedMain.innerHTML = data.wspd ? data.wspd : 'N/A';
      } else {
        alert('No weather data available for this city.');
        if (temperature) temperature.innerHTML = 'N/A';
        const temperatureMain = document.getElementById('Temperature_main');
        if (temperatureMain) temperatureMain.innerHTML = 'N/A';
        if (tmin) tmin.innerHTML = 'N/A';
        if (tmax) tmax.innerHTML = 'N/A';
        if (feelsLike) feelsLike.innerHTML = 'N/A';
        if (humidity) humidity.innerHTML = 'N/A';
        const humidityMain = document.getElementById('Humidity_main');
        if (humidityMain) humidityMain.innerHTML = 'N/A';
        if (precipitation) precipitation.innerHTML = 'N/A';
        if (windSpeed) windSpeed.innerHTML = 'N/A';
        const windSpeedMain = document.getElementById('Wind_speed_main');
        if (windSpeedMain) windSpeedMain.innerHTML = 'N/A';
        if (sunriseTime) sunriseTime.innerHTML = 'N/A';
      }
    })
    .catch((err) => {
      console.error(err);
      alert('Error fetching weather data. Please try again.');
      if (temperature) temperature.innerHTML = 'Error';
      const temperatureMain = document.getElementById('Temperature_main');
      if (temperatureMain) temperatureMain.innerHTML = 'Error';
      if (tmin) tmin.innerHTML = 'Error';
      if (tmax) tmax.innerHTML = 'Error';
      if (feelsLike) feelsLike.innerHTML = 'Error';
      if (humidity) humidity.innerHTML = 'Error';
      const humidityMain = document.getElementById('Humidity_main');
      if (humidityMain) humidityMain.innerHTML = 'Error';
      if (precipitation) precipitation.innerHTML = 'Error';
      if (windSpeed) windSpeed.innerHTML = 'Error';
      const windSpeedMain = document.getElementById('Wind_speed_main');
      if (windSpeedMain) windSpeedMain.innerHTML = 'Error';
      if (sunriseTime) sunriseTime.innerHTML = 'Error';
    });
};

const populateTable = () => {
  const tableCities = [
    { name: 'Pune', id: 'pune' },
    { name: 'Bangalore', id: 'bangalore' },
    { name: 'Hyderabad', id: 'hyderabad' },
    { name: 'Russia', id: 'russia' }
  ];
  const today = new Date().toISOString().split('T')[0];
  tableCities.forEach((city) => {
    const coords = cityCoords[city.name];
    if (!coords) return;
    const url = `https://meteostat.p.rapidapi.com/point/daily?lat=${coords.lat}&lon=${coords.lon}&start=${today}&end=${today}`;

    // Fetch weather data
    fetch(url, options)
      .then((res) => res.json())
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const data = res.data[0];
          document.getElementById(`${city.id}-date`).innerHTML = data.date || 'N/A';
          document.getElementById(`${city.id}-feels`).innerHTML = data.tavg ? data.tavg + '°C' : 'N/A';
          document.getElementById(`${city.id}-min`).innerHTML = data.tmin ? data.tmin + '°C' : 'N/A';
          document.getElementById(`${city.id}-max`).innerHTML = data.tmax ? data.tmax + '°C' : 'N/A';
          document.getElementById(`${city.id}-precip`).innerHTML = data.prcp ? data.prcp + ' mm' : 'N/A';
          document.getElementById(`${city.id}-wind`).innerHTML = data.wspd ? data.wspd + ' km/h' : 'N/A';
          // Note: Pressure not available in meteostat daily data, leaving as is
        }
      })
      .catch((err) => console.error('Error fetching table data for ' + city.name, err));

    // Fetch sunrise data
    const sunriseUrl = `https://api.sunrise-sunset.org/json?lat=${coords.lat}&lng=${coords.lon}&formatted=0`;
    fetch(sunriseUrl)
      .then((res) => res.json())
      .then((sunriseRes) => {
        if (sunriseRes.status === 'OK') {
          const sunrise = new Date(sunriseRes.results.sunrise);
          const sunriseLocal = sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          document.getElementById(`${city.id}-sunrise`).innerHTML = sunriseLocal;
        } else {
          document.getElementById(`${city.id}-sunrise`).innerHTML = 'N/A';
        }
      })
      .catch((err) => {
        console.error('Error fetching sunrise data for ' + city.name, err);
        document.getElementById(`${city.id}-sunrise`).innerHTML = 'Error';
      });
  });
};

submit.addEventListener("click", (e) => {
  e.preventDefault();
  const cityValue = city.value.trim();
  if (cityValue) {
    getweather(cityValue);
  }
});

getweather("Delhi");
populateTable();
