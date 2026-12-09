// Типи даних проєкту

export type Region = "Європа" | "Азія";
export type RegionFilter = Region | "all";
export type Theme = "light" | "dark";
export type LoadingState = "idle" | "loading" | "ready" | "error";

// Структура об'єкта міста

export interface City {
    id: number;
    name: string;
    country: string;
    region: Region;
    image: string;
    description: string;
}
