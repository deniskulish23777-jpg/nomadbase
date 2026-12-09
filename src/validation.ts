import type { City } from "./types/city";

// Перевірка одного міста

export function isCity(value: unknown): value is City {
    return (
        typeof value === "object" &&
        value !== null &&
        "id" in value &&
        typeof value.id === "number" &&
        Number.isSafeInteger(value.id) &&
        "name" in value &&
        typeof value.name === "string" &&
        "country" in value &&
        typeof value.country === "string" &&
        "region" in value &&
        (value.region === "Європа" || value.region === "Азія") &&
        "image" in value &&
        typeof value.image === "string" &&
        "description" in value &&
        typeof value.description === "string"
    );
}

// Перевірка всього масиву міст

export function isCityArray(value: unknown): value is City[] {
    return Array.isArray(value) && value.every(isCity);
}
