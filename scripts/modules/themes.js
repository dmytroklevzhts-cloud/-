/**
 * Керування темою сайту (Світла / Темна)
 * Модуль перемикання та збереження обраної теми
 */

export function initThemes() {
    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    if (!themeToggleBtn) return;

    // Перевірка збереженої теми або системних налаштувань
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isInitiallyDark = savedTheme === "dark" || (!savedTheme && systemPrefersDark);

    if (isInitiallyDark) {
        document.documentElement.classList.add("dark");
        updateThemeUI(true);
    } else {
        document.documentElement.classList.remove("dark");
        updateThemeUI(false);
    }

    // Обробник кліку по кнопці
    themeToggleBtn.addEventListener("click", () => {
        const isDark = document.documentElement.classList.toggle("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        updateThemeUI(isDark);
    });

    function updateThemeUI(isDark) {
        const label = isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему";
        themeToggleBtn.setAttribute("aria-label", label);
        themeToggleBtn.setAttribute("title", label);
    }
}
