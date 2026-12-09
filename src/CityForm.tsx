import { useState } from "react";
import type { FormEvent } from "react";
import type { City, Region } from "./types/city";

export type NewCity = Omit<City, "id">;

interface FormProps {
    onAdd: (city: NewCity) => void;
}

// Контрольована форма додавання міста

export function CityForm({ onAdd }: FormProps) {
    const [name, setName] = useState("");
    const [country, setCountry] = useState("");
    const [region, setRegion] = useState<Region>("Європа");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState("");
    const [error, setError] = useState("");

    // Перевірка та відправлення форми

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (name.trim().length < 2) {
            setError("Введіть назву міста.");
            return;
        }

        if (country.trim().length < 2) {
            setError("Введіть назву країни.");
            return;
        }

        if (description.trim().length < 10) {
            setError("Опис має містити щонайменше 10 символів.");
            return;
        }

        if (!image.trim()) {
            setError("Вкажіть адресу фотографії.");
            return;
        }

        setError("");

        onAdd({
            name: name.trim(),
            country: country.trim(),
            region,
            description: description.trim(),
            image: image.trim()
        });
    }

    return (
        <>
            <h1>Додати місто</h1>

            <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="name">Назва міста</label>
                <input id="name" value={name} onChange={(event) => setName(event.target.value)} />

                <label htmlFor="country">Країна</label>
                <input
                    id="country"
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                />

                <label htmlFor="region">Регіон</label>
                <select
                    id="region"
                    value={region}
                    onChange={(event) => {
                        setRegion(event.target.value === "Азія" ? "Азія" : "Європа");
                    }}
                >
                    <option value="Європа">Європа</option>
                    <option value="Азія">Азія</option>
                </select>

                <label htmlFor="description">Опис міста</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                />

                <label htmlFor="image">Адреса фотографії</label>
                <input
                    id="image"
                    value={image}
                    placeholder="images/lisbon.jpg"
                    onChange={(event) => setImage(event.target.value)}
                />

                {error && (
                    <p role="alert" style={{ color: "var(--color-error)" }}>
                        {error}
                    </p>
                )}

                <button type="submit">Додати місто</button>
            </form>
        </>
    );
}
