// Встановлення початкової теми сайту

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
    root.dataset.theme = savedTheme;
} else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.dataset.theme = "dark";
} else {
    root.dataset.theme = "light";
}


// Перемикання та збереження теми

themeButton.addEventListener("click", function () {
    if (root.dataset.theme === "dark") {
        root.dataset.theme = "light";
    } else {
        root.dataset.theme = "dark";
    }

    localStorage.setItem("theme", root.dataset.theme);
});


// Масив усіх міст та стан завантаження

let allCities = [];
let citiesState = "idle";


// Пошук міст за назвою та фільтрація за регіоном

function filterCities() {
    if (citiesState !== "ready") {
        return;
    }

    const search = document.querySelector("#city-search").value.toLowerCase();
    const region = document.querySelector("#region-filter").value;

    const filteredCities = allCities.filter(function (city) {
        const matchesSearch = city.name.toLowerCase().includes(search);
        const matchesRegion = region === "all" || city.region === region;

        return matchesSearch && matchesRegion;
    });

    renderCities(filteredCities);
}


// Створення та відображення карток міст

function renderCities(cities) {
    const cityList = document.querySelector("#city-list");

    cityList.textContent = "";

    if (cities.length === 0) {
        cityList.textContent = "Міста не знайдено.";
        return;
    }

    cities.forEach(function (city) {
        const card = document.createElement("article");
        card.className = "city-card";

        const title = document.createElement("h2");
        title.textContent = city.name;

        const image = document.createElement("img");
        image.src = city.image;
        image.alt = city.name;

        const country = document.createElement("p");
        country.textContent = city.country;

        const description = document.createElement("p");
        description.textContent = city.description;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Детальніше";
        button.className = "card-button";
        button.dataset.id = city.id;

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(country);
        card.appendChild(description);
        card.appendChild(button);

        cityList.appendChild(card);
    });
}


// Відкриття модального вікна та повернення фокуса

function openModal(city, button) {
    const modal = document.querySelector("#city-modal");

    document.querySelector("#modal-title").textContent = city.name;
    document.querySelector("#modal-country").textContent = city.country;
    document.querySelector("#modal-region").textContent = city.region;
    document.querySelector("#modal-description").textContent = city.description;

    modal.showModal();

    modal.addEventListener("close", function () {
        button.focus();
    }, { once: true });
}


// Завантаження міст та обробка помилок

async function loadCities() {
    if (citiesState === "loading") {
        return;
    }

    const cityList = document.querySelector("#city-list");

    citiesState = "loading";
    cityList.textContent = "Завантаження...";

    try {
        const response = await fetch("cities.json");

        if (!response.ok) {
            throw new Error("Помилка завантаження");
        }

        allCities = await response.json();

        citiesState = "ready";

        filterCities();

    } catch (error) {
        citiesState = "error";

        cityList.textContent = "Не вдалося завантажити міста.";

        const retryButton = document.createElement("button");
        retryButton.type = "button";
        retryButton.textContent = "Спробувати ще раз";
        retryButton.className = "card-button";

        retryButton.addEventListener("click", loadCities);

        cityList.appendChild(retryButton);
    }
}


// Запуск каталогу та відстеження пошуку і фільтрації

if (document.querySelector("#city-list")) {
    loadCities();

    document.querySelector("#city-search").addEventListener("input", filterCities);

    document.querySelector("#region-filter").addEventListener("change", filterCities);


    // Делегування подій для кнопок карток

    document.querySelector("#city-list").addEventListener("click", function (event) {
        const button = event.target.closest("button[data-id]");

        if (button) {
            const city = allCities.find(function (city) {
                return city.id === Number(button.dataset.id);
            });

            if (city) {
                openModal(city, button);
            }
        }
    });
}


// Закриття модального вікна

const modal = document.querySelector("#city-modal");

if (modal) {

    // Закриття за допомогою кнопки

    document.querySelector("#modal-close").addEventListener("click", function () {
        modal.close();
    });


    // Закриття при натисканні за межами вікна

    modal.addEventListener("click", function (event) {
        const rect = modal.getBoundingClientRect();

        if (
            event.target === modal &&
            (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            )
        ) {
            modal.close();
        }
    });
}