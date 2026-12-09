import { defineConfig } from "vite";

// Налаштування збірки трьох сторінок

export default defineConfig({
    base: "./",
    build: {
        rollupOptions: {
            input: {
                main: "index.html",
                cities: "cities.html",
                finder: "finder.html"
            }
        }
    }
});
