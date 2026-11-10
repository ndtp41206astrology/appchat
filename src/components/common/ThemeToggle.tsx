import React from "react";
import { useTheme } from "../../hooks/useTheme";

export const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label="Chuyển đổi giao diện sáng/tối"
            className="p-2 rounded-xl transition-all duration-200 border
                 bg-white text-gray-700 border-gray-200 hover:bg-gray-100
                 dark:bg-gray-800 dark:text-yellow-400 dark:border-gray-700 dark:hover:bg-gray-700"
        >
            {theme === "dark" ? (
                <span className="text-lg">☀️</span>
            ) : (
                <span className="text-lg">🌙</span>
            )}
        </button>
    );
};
