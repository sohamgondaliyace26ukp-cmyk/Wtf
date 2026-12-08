
// WanderGo Travel Portal

const API_URL = "https://restcountries.com/v3.1/all?fields=name,capital,region,flags,population";

const destinationGrid = document.getElementById("destination-grid");
const loadingMessage = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");
const searchInput = document.getElementById("search-input");
const savedList = document.getElementById("saved-list");
const savedCount = document.getElementById("saved-count");

let allDestinations = [];

let savedDestinations = JSON.parse(
  localStorage.getItem("wandergo-saved") || "[]"
);

// 1. CALLBACK: Load preferences first.

function loadPreferences(callback) {

  const savedTheme =
    localStorage.getItem("wandergo-theme") || "light";

  document.body.classList.toggle(
    "dark-theme",
    savedTheme === "dark"
  );

  updateThemeButton();

  const lastVisit = sessionStorage.getItem(
    "wandergo-last-visit"
  );

  sessionStorage.setItem(
    "wandergo-last-visit",
    new Date().toLocaleString()
  );

  console.log(
    lastVisit
      ? "Welcome back!"
      : "New browser session started."
  );

  callback();
}


// 2. CALLBACK + FETCH API

function fetchDestinations(callback) {

  fetch(API_URL)

    .then(function(response) {

      if (!response.ok) {
        throw new Error(
          "Destination service error: " + response.status
        );
      }

      return response.json();

    })

    .then(function(data) {

      callback(null, data);

    })

    .catch(function(error) {

      callback(error, null);

    });
}


// 3. CALLBACK: Handle retrieved data.

function handleDestinations(error, data) {

  loadingMessage.textContent = "";

  if (error) {

    errorMessage.textContent =
      "Could not load destinations. Check your internet connection. "
      + error.message;

    destinationGrid.innerHTML = "";

    return;
  }

  allDestinations = data

    .filter(country =>
      country.name &&
      country.name.common &&
      country.flags &&
      country.flags.png
    )

    .sort((a, b) =>
      a.name.common.localeCompare(b.name.common)
    )

    .slice(0, 18);

  renderDestinations(allDestinations);
}


// 4. Display JSON data dynamically.

function renderDestinations(destinations) {

  destinationGrid.innerHTML = "";

  if (destinations.length === 0) {

    destinationGrid.innerHTML =
      '<p class="muted">No destinations found.</p>';

    return;
  }

  destinations.forEach(function(country) {

    const name = country.name.common;

    const capital = country.capital
      ? country.capital[0]
      : "Capital not listed";

    const region = country.region || "Region not listed";

    const isSaved = savedDestinations.some(
      item => item.name === name
    );

    const card = document.createElement("article");

    card.className = "destination-card";

    const image = document.createElement("img");

    image.src = country.flags.png;
    image.alt = "Flag of " + name;
    image.loading = "lazy";

    const info = document.createElement("div");

    info.className = "destination-info";

    const heading = document.createElement("h3");

    heading.textContent = name;

    const details = document.createElement("p");

    details.textContent =
      "Capital: " + capital + " · " + region;

    const actions = document.createElement("div");

    actions.className = "card-actions";

    const regionText = document.createElement("small");

    regionText.className = "muted";
    regionText.textContent = region;

    const saveButton = document.createElement("button");

    saveButton.className = "save-button";
    saveButton.type = "button";

    saveButton.textContent = isSaved
      ? "✓ Saved"
      : "+ Save trip";

    saveButton.addEventListener("click", function() {

      toggleSavedDestination({
        name: name,
        capital: capital,
        region: region
      });

      renderDestinations(destinations);

    });

    actions.append(regionText, saveButton);

    info.append(heading, details, actions);

    card.append(image, info);

    destinationGrid.appendChild(card);

  });
}


// 5. Search destinations without reloading.

function searchDestinations() {

  const query = searchInput.value.trim().toLowerCase();

  sessionStorage.setItem("wandergo-last-search", query);

  const filtered = allDestinations.filter(function(country) {

    const name = country.name.common.toLowerCase();

    const region = (country.region || "").toLowerCase();

    return name.includes(query) || region.includes(query);

  });

  renderDestinations(filtered);
}

document.getElementById("search-button")
  .addEventListener("click", searchDestinations);

searchInput.addEventListener("keydown", function(event) {

  if (event.key === "Enter") {
    searchDestinations();
  }

});

document.getElementById("clear-button")
  .addEventListener("click", function() {

    searchInput.value = "";

    sessionStorage.removeItem("wandergo-last-search");

    renderDestinations(allDestinations);

  });


// 6. LOCAL STORAGE: Save selected destinations.

function toggleSavedDestination(destination) {

  const exists = savedDestinations.some(
    item => item.name === destination.name
  );

  if (exists) {

    savedDestinations = savedDestinations.filter(
      item => item.name !== destination.name
    );

  } else {

    savedDestinations.push(destination);

  }

  localStorage.setItem(
    "wandergo-saved",
    JSON.stringify(savedDestinations)
  );

  renderSavedDestinations();
}


// Display saved destinations.

function renderSavedDestinations() {

  savedCount.textContent = savedDestinations.length;

  savedList.innerHTML = "";

  if (savedDestinations.length === 0) {

    savedList.innerHTML =
      '<p class="muted">You have not saved any destinations yet.</p>';

    return;
  }

  savedDestinations.forEach(function(destination) {

    const chip = document.createElement("span");

    chip.className = "saved-chip";

    chip.textContent =
      destination.name + " (" + destination.region + ")";

    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.textContent = "×";

    removeButton.setAttribute(
      "aria-label",
      "Remove " + destination.name
    );

    removeButton.addEventListener("click", function() {

      toggleSavedDestination(destination);

      renderDestinations(allDestinations);

    });

    chip.appendChild(removeButton);

    savedList.appendChild(chip);

  });
}


// 7. LOCAL STORAGE: Remember theme preference.

function updateThemeButton() {

  const button = document.getElementById("theme-toggle");

  button.textContent =
    document.body.classList.contains("dark-theme")
      ? "☀ Light"
      : "☾ Dark";

}

document.getElementById("theme-toggle")
  .addEventListener("click", function() {

    document.body.classList.toggle("dark-theme");

    const theme =
      document.body.classList.contains("dark-theme")
        ? "dark"
        : "light";

    localStorage.setItem("wandergo-theme", theme);

    updateThemeButton();

  });


// 8. setTimeout(): Show promotional message after 2 seconds.

const promotionalMessages = [

  "Your next adventure is waiting. Start exploring today!",

  "Save your favourite destinations and build your travel shortlist.",

  "Discover a new country and make your next holiday memorable."

];

let promoIndex = 0;

setTimeout(function() {

  document.getElementById("offer-message").textContent =
    promotionalMessages[promoIndex];

  document.getElementById("offer-status").textContent =
    "Offer message updated";

}, 2000);


// 9. setInterval(): Change promotional message every 6 seconds.

setInterval(function() {

  promoIndex =
    (promoIndex + 1) % promotionalMessages.length;

  document.getElementById("offer-message").textContent =
    promotionalMessages[promoIndex];

  document.getElementById("offer-status").textContent =
    "Updated at " + new Date().toLocaleTimeString();

}, 6000);


// 10. Start the callback sequence.

loadPreferences(function() {

  renderSavedDestinations();

  fetchDestinations(handleDestinations);

});
