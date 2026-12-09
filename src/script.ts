import type { City, LoadingState, RegionFilter, Theme } from "./types/city";
import { isCityArray } from "./validation";

// Встановлення та збереження теми

const root = document.documentElement;
const themeButton = document.querySelector<HTMLButtonElement>("#theme-toggle");
const savedTheme = localStorage.getItem("theme");

const initialTheme: Theme =
    savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

root.dataset.theme = initialTheme;

if (themeButton) {
    themeButton.addEventListener("click", function () {
        const theme: Theme = root.dataset.theme === "dark" ? "light" : "dark";

        root.dataset.theme = theme;
        localStorage.setItem("theme", theme);
    });
}

// Елементи каталогу та стан завантаження

const cityList = document.querySelector<HTMLElement>("#city-list");
const searchInput = document.querySelector<HTMLInputElement>("#city-search");
const regionFilter = document.querySelector<HTMLSelectElement>("#region-filter");
const modal = document.querySelector<HTMLDialogElement>("#city-modal");

let allCities: City[] = [];
let citiesState: LoadingState = "idle";

// Пошук та фільтрація міст

function filterCities(): void {
    if (citiesState !== "ready" || !searchInput || !regionFilter) return;

    const search = searchInput.value.toLowerCase();
    const selected = regionFilter.value;

    const region: RegionFilter = selected === "Європа" || selected === "Азія" ? selected : "all";

    const filteredCities = allCities.filter(function (city) {
        const matchesSearch = city.name.toLowerCase().includes(search);
        const matchesRegion = region === "all" || city.region === region;

        return matchesSearch && matchesRegion;
    });

    renderCities(filteredCities);
}

// Створення та відображення карток міст

function renderCities(cities: City[]): void {
    if (!cityList) return;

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
        button.dataset.id = String(city.id);

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(country);
        card.appendChild(description);
        card.appendChild(button);

        cityList.appendChild(card);
    });
}

// Заповнення тексту HTML-елемента

function setText(selector: string, text: string): void {
    const element = document.querySelector(selector);

    if (element) element.textContent = text;
}

// Відкриття модального вікна та повернення фокуса

function openModal(city: City, button: HTMLButtonElement): void {
    if (!modal) return;

    setText("#modal-title", city.name);
    setText("#modal-country", city.country);
    setText("#modal-region", city.region);
    setText("#modal-description", city.description);

    modal.showModal();

    modal.addEventListener(
        "close",
        function () {
            button.focus();
        },
        { once: true }
    );
}

// Завантаження JSON, перевірка даних та обробка помилок

async function loadCities(): Promise<void> {
    if (!cityList || citiesState === "loading") return;

    citiesState = "loading";
    cityList.textContent = "Завантаження...";

    try {
        const response = await fetch("cities.json");

        if (!response.ok) {
            throw new Error("Помилка завантаження");
        }

        const data: unknown = await response.json();

        if (!isCityArray(data)) {
            throw new Error("Некоректний формат даних");
        }

        allCities = data;
        citiesState = "ready";

        filterCities();
    } catch {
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

// Запуск каталогу та делегування подій

if (cityList && searchInput && regionFilter) {
    loadCities();

    searchInput.addEventListener("input", filterCities);
    regionFilter.addEventListener("change", filterCities);

    cityList.addEventListener("click", function (event) {
        if (!(event.target instanceof Element)) return;

        const button = event.target.closest<HTMLButtonElement>("button[data-id]");

        if (!button) return;

        const city = allCities.find(function (city) {
            return city.id === Number(button.dataset.id);
        });

        if (city) openModal(city, button);
    });
}

// Закриття модального вікна

if (modal) {
    document.querySelector("#modal-close")?.addEventListener("click", function () {
        modal.close();
    });

    modal.addEventListener("click", function (event) {
        const rect = modal.getBoundingClientRect();

        if (
            event.target === modal &&
            (event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom)
        ) {
            modal.close();
        }
    });
}
