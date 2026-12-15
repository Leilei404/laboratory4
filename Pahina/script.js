const requestForm = document.getElementById("requestForm");
const requestList = document.getElementById("requestList");
const message = document.getElementById("message");

const STORAGE_KEY = "studentHelpDeskRequests";

function getRequests() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        const requests = savedData ? JSON.parse(savedData) : [];
        return Array.isArray(requests) ? requests : [];
    } catch (error) {
        console.error("Unable to read saved requests:", error);
        return [];
    }
}

function saveRequests(requests) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
        return true;
    } catch (error) {
        console.error("Unable to save requests:", error);
        return false;
    }
}

function generateReferenceNumber() {
    return "SH-" + Date.now().toString(36).toUpperCase()
        + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function displayRequests() {
    const requests = getRequests();
    requestList.replaceChildren();

    if (requests.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.textContent = "No requests have been submitted yet.";
        row.appendChild(cell);
        requestList.appendChild(row);
        return;
    }

    requests.forEach(function(request) {
        const row = document.createElement("tr");
        const values = [
            request.reference,
            request.studentName,
            request.category,
            request.priority,
            request.status
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        requestList.appendChild(row);
    });
}

requestForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const studentName = document.getElementById("studentName")
        .value.trim();
    const category = document.getElementById("category").value;
    const priority = document.getElementById("priority").value;
    const location = document.getElementById("location")
        .value.trim();
    const description = document.getElementById("description")
        .value.trim();

    if (!studentName || !category || !priority ||
        !location || !description) {
        message.textContent = "Please complete all required fields.";
        return;
    }

    const request = {
        reference: generateReferenceNumber(),
        studentName: studentName,
        category: category,
        priority: priority,
        location: location,
        description: description,
        status: "Pending",
        submittedAt: new Date().toISOString()
    };

    const requests = getRequests();
    requests.unshift(request);

    if (!saveRequests(requests)) {
        message.textContent =
            "Unable to save the request. Check browser storage settings.";
        return;
    }

    message.textContent =
        "Request submitted successfully! Reference number: "
        + request.reference;

    requestForm.reset();
    displayRequests();
});

requestForm.addEventListener("reset", function() {
    message.textContent = "";
});

displayRequests();

/* ---------- Weather API (Open-Meteo, no API key needed) ---------- */

const weatherCard = document.getElementById("weatherCard");
const weatherScene = document.getElementById("weatherScene");
const weatherText = document.getElementById("weatherText");
const refreshWeather = document.getElementById("refreshWeather");

/* Change these values to your own school or town if needed. */
const LATITUDE = 7.9064;
const LONGITUDE = 125.0942;
const PLACE_NAME = "Valencia City";

const WEATHER_API_URL =
    "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + LATITUDE
    + "&longitude=" + LONGITUDE
    + "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day"
    + "&timezone=auto";

function describeWeather(code) {
    if (code === 0) return "Clear sky";
    if (code <= 2) return "Partly cloudy";
    if (code === 3) return "Overcast";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Snow";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code >= 95) return "Thunderstorm";
    return "Cloudy";
}

/* Decide which animated scene to show */
function getSceneType(code, isDay) {
    if (code === 0) return isDay ? "clear-day" : "clear-night";
    if (code <= 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 95) return "storm";
    return "cloudy";
}

function addElement(className, styles) {
    const element = document.createElement("div");
    element.className = className;
    Object.assign(element.style, styles);
    weatherScene.appendChild(element);
}

function addClouds(count) {
    for (let i = 0; i < count; i++) {
        addElement("cloud", {
            top: (15 + Math.random() * 90) + "px",
            animationDuration: (25 + Math.random() * 25) + "s",
            animationDelay: "-" + (Math.random() * 40) + "s",
            transform: "scale(" + (0.8 + Math.random() * 0.8) + ")"
        });
    }
}

function addDrops(count) {
    for (let i = 0; i < count; i++) {
        addElement("drop", {
            left: (Math.random() * 100) + "%",
            animationDuration: (0.6 + Math.random() * 0.5) + "s",
            animationDelay: "-" + (Math.random() * 2) + "s"
        });
    }
}

function addFlakes(count) {
    for (let i = 0; i < count; i++) {
        addElement("flake", {
            left: (Math.random() * 100) + "%",
            animationDuration: (4 + Math.random() * 4) + "s",
            animationDelay: "-" + (Math.random() * 8) + "s"
        });
    }
}

/* Builds the animated scene for a weather code (0 = clear, 63 = rain, 95 = storm...) */
function setWeatherScene(code, isDay) {
    const type = getSceneType(code, isDay);
    weatherCard.dataset.weather = type;
    weatherScene.replaceChildren();

    if (type === "clear-day") {
        addElement("sun", {});
    } else if (type === "clear-night") {
        addElement("moon", {});
        for (let i = 0; i < 25; i++) {
            addElement("star", {
                top: (Math.random() * 90) + "%",
                left: (Math.random() * 100) + "%",
                animationDelay: "-" + (Math.random() * 3) + "s"
            });
        }
    } else if (type === "cloudy") {
        if (isDay && code <= 2) {
            addElement("sun", {});
        }
        addClouds(5);
    } else if (type === "rain") {
        addClouds(5);
        addDrops(45);
    } else if (type === "storm") {
        addClouds(6);
        addDrops(60);
        addElement("flash", {});
    } else if (type === "snow") {
        addClouds(4);
        addFlakes(40);
    } else if (type === "fog") {
        for (let i = 0; i < 4; i++) {
            addElement("fog", {
                top: (15 + i * 40) + "px",
                animationDuration: (6 + i * 2) + "s"
            });
        }
    }
}

async function loadWeather() {
    weatherText.className = "";
    weatherText.textContent = "Loading weather...";

    try {
        const response = await fetch(WEATHER_API_URL);

        if (!response.ok) {
            throw new Error("Server responded with status " + response.status);
        }

        const data = await response.json();
        const current = data.current;

        weatherText.textContent =
            PLACE_NAME + ": " + describeWeather(current.weather_code)
            + ", " + current.temperature_2m + " \u00B0C"
            + " | Humidity " + current.relative_humidity_2m + "%"
            + " | Wind " + current.wind_speed_10m + " km/h";

        setWeatherScene(current.weather_code, current.is_day === 1);
    } catch (error) {
        console.error("Unable to load weather:", error);
        weatherText.className = "error";
        weatherText.textContent =
            "Weather is unavailable right now. Check your internet connection.";
        setWeatherScene(3, true);
    }
}

refreshWeather.addEventListener("click", loadWeather);

loadWeather();
