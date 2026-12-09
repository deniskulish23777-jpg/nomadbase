import type { ReactNode } from "react";
import { Link } from "react-router";
import type { City, RegionFilter } from "./types/city";

// Шапка та навігація

interface HeaderProps {
    onToggleTheme: () => void;
}

export function Header({ onToggleTheme }: HeaderProps) {
    return (
        <header>
            <Link className="logo" to="/">
                NomadBase
            </Link>

            <nav>
                <Link to="/">Головна</Link>
                <Link to="/cities">Міста</Link>
                <Link to="/add">Додати місто</Link>

                <button onClick={onToggleTheme}>Змінити тему</button>
            </nav>
        </header>
    );
}

// Загальний макет сайту

interface LayoutProps {
    children: ReactNode;
    onToggleTheme: () => void;
}

export function Layout({ children, onToggleTheme }: LayoutProps) {
    return (
        <>
            <Header onToggleTheme={onToggleTheme} />

            <aside>
                <h2>Критерії вибору</h2>
                <ul>
                    <li>Вартість життя</li>
                    <li>Безпека</li>
                    <li>Клімат</li>
                    <li>Швидкість інтернету</li>
                    <li>Якість життя</li>
                </ul>
            </aside>

            <main>{children}</main>

            <footer>
                <p>NomadBase — 2026</p>
            </footer>
        </>
    );
}

// Пошук та фільтрація

interface FiltersProps {
    search: string;
    region: RegionFilter;
    onSearchChange: (value: string) => void;
    onRegionChange: (value: RegionFilter) => void;
}

export function CityFilters({ search, region, onSearchChange, onRegionChange }: FiltersProps) {
    return (
        <>
            <label htmlFor="city-search">Пошук міста:</label>

            <input
                id="city-search"
                type="search"
                placeholder="Назва міста"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
            />

            <label htmlFor="region-filter">Регіон:</label>

            <select
                id="region-filter"
                value={region}
                onChange={(event) => {
                    const value = event.target.value;

                    if (value === "Європа" || value === "Азія") {
                        onRegionChange(value);
                    } else {
                        onRegionChange("all");
                    }
                }}
            >
                <option value="all">Усі регіони</option>
                <option value="Європа">Європа</option>
                <option value="Азія">Азія</option>
            </select>
        </>
    );
}

// Картка одного міста

interface CardProps {
    city: City;
    onDetails: (city: City, button: HTMLButtonElement) => void;
}

export function CityCard({ city, onDetails }: CardProps) {
    return (
        <article className="city-card">
            <img src={city.image} alt={city.name} />

            <h2>{city.name}</h2>

            <p>{city.country}</p>
            <p>{city.description}</p>

            <button
                className="card-button"
                onClick={(event) => onDetails(city, event.currentTarget)}
            >
                Детальніше
            </button>

            <Link to={`/cities/${city.id}`}>Сторінка міста</Link>
        </article>
    );
}

// Перелік карток міст

interface ListProps {
    cities: City[];
    onDetails: (city: City, button: HTMLButtonElement) => void;
}

export function CityList({ cities, onDetails }: ListProps) {
    if (cities.length === 0) {
        return <p>Міста не знайдено.</p>;
    }

    return (
        <div className="city-grid">
            {cities.map((city) => (
                <CityCard key={city.id} city={city} onDetails={onDetails} />
            ))}
        </div>
    );
}
