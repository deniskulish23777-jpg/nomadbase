import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./app";

// Запуск React-застосунку

const root = document.querySelector("#root");

if (root) {
    createRoot(root).render(
        <HashRouter>
            <App />
        </HashRouter>
    );
}
