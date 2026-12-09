import { useEffect, useState } from "react";
import { Routes, Route, Link, useParams, useNavigate } from "react-router";

import { Layout, CityFilters, CityList } from "./components";
import { CityModal } from "./CityModal";
import { CityForm } from "./CityForm";
import type { NewCity } from "./CityForm";

import type { City, Theme, LoadingState, RegionFilter } from "./types/city";

import { isCityArray } from "./validation";

// Головна сторінка

function HomePage() {
    return (
        <>
            <h1>NomadBase</h1>
            <p>Знайди своє ідеальне місто для життя та віддаленої роботи.</p>

            <section>
                <h2>Про проєкт</h2>
                <p>
                    NomadBase допомагає мандрівникам та віддаленим працівникам порівнювати міста
                    світу.
                </p>
            </section>

            <section>
                <h2>Можливості проєкту</h2>
                <ul>
                    <li>Каталог міст світу</li>
                    <li>Пошук та фільтрація міст</li>
                    <li>Перегляд інформації про міста</li>
                    <li>Додавання нових міст</li>
                </ul>
            </section>

            <Link to="/cities">Перейти до каталогу</Link>
        </>
    );
}

// Сторінка каталогу

interface CatalogProps {
    cities: City[];
}

function CatalogPage({ cities }: CatalogProps) {
    const [search, setSearch] = useState("");
    const [region, setRegion] = useState<RegionFilter>("all");

    const [selected, setSelected] = useState<{
        city: City;
        button: HTMLButtonElement;
    } | null>(null);

    // Фільтрація міст

    const filteredCities = cities.filter((city) => {
        const matchesSearch = city.name.toLowerCase().includes(search.toLowerCase());

        const matchesRegion = region === "all" || city.region === region;

        return matchesSearch && matchesRegion;
    });

    return (
        <>
            <h1>Каталог міст</h1>
            <h2>Популярні напрямки</h2>

            <CityFilters
                search={search}
                region={region}
                onSearchChange={setSearch}
                onRegionChange={setRegion}
            />

            <CityList
                cities={filteredCities}
                onDetails={(city, button) => {
                    setSelected({ city, button });
                }}
            />

            {selected && (
                <CityModal
                    city={selected.city}
                    onClose={() => {
                        selected.button.focus();
                        setSelected(null);
                    }}
                />
            )}
        </>
    );
}

// Окрема сторінка міста

function CityDetails({ cities }: CatalogProps) {
    const { id } = useParams();

    const city = cities.find((city) => city.id === Number(id));

    if (!city) {
        return <p>Місто не знайдено.</p>;
    }

    return (
        <>
            <h1>{city.name}</h1>

            <img src={city.image} alt={city.name} style={{ maxWidth: "600px", width: "100%" }} />

            <p>Країна: {city.country}</p>
            <p>Регіон: {city.region}</p>
            <p>{city.description}</p>

            <Link to="/cities">Повернутися до каталогу</Link>
        </>
    );
}

// Головний компонент застосунку

export default function App() {
    const navigate = useNavigate();

    const [cities, setCities] = useState<City[]>([]);
    const [status, setStatus] = useState<LoadingState>("loading");
    const [retry, setRetry] = useState(0);

    // Початкова тема

    const [theme, setTheme] = useState<Theme>(() => {
        const saved = localStorage.getItem("theme");

        if (saved === "light" || saved === "dark") {
            return saved;
        }

        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });

    // Збереження теми

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    // Завантаження та перевірка JSON

    useEffect(() => {
        const controller = new AbortController();

        async function loadCities() {
            try {
                const response = await fetch("cities.json", {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Помилка завантаження");
                }

                const data: unknown = await response.json();

                if (!isCityArray(data)) {
                    throw new Error("Некоректні дані");
                }

                if (!controller.signal.aborted) {
                    setCities(data);
                    setStatus("ready");
                }
            } catch {
                if (!controller.signal.aborted) {
                    setStatus("error");
                }
            }
        }

        loadCities();

        // Скасування запиту

        return () => controller.abort();
    }, [retry]);

    // Додавання нового міста

    function addCity(city: NewCity) {
        setCities((previous) => {
            const id = previous.reduce((max, item) => Math.max(max, item.id), 0) + 1;

            return [...previous, { ...city, id }];
        });

        navigate("/cities");
    }

    // Стани завантаження

    const loadingMessage =
        status === "error" ? (
            <>
                <p>Не вдалося завантажити міста.</p>

                <button
                    onClick={() => {
                        setStatus("loading");
                        setRetry((previous) => previous + 1);
                    }}
                >
                    Спробувати ще раз
                </button>
            </>
        ) : (
            <p>Завантаження...</p>
        );

    // Маршрутизація між сторінками

    return (
        <Layout
            onToggleTheme={() => {
                setTheme((previous) => (previous === "dark" ? "light" : "dark"));
            }}
        >
            <Routes>
                <Route path="/" element={<HomePage />} />

                <Route
                    path="/cities"
                    element={status === "ready" ? <CatalogPage cities={cities} /> : loadingMessage}
                />

                <Route
                    path="/cities/:id"
                    element={status === "ready" ? <CityDetails cities={cities} /> : loadingMessage}
                />

                <Route
                    path="/add"
                    element={status === "ready" ? <CityForm onAdd={addCity} /> : loadingMessage}
                />

                <Route path="*" element={<p>Сторінку не знайдено.</p>} />
            </Routes>
        </Layout>
    );
}
