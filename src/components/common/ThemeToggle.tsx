
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme.ts";

export const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label="Chuyển đổi giao diện sáng/tối"
            title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            className="flex h-10 w-10 items-center justify-center rounded-lg
                border border-[var(--border)]
                bg-[var(--card-bg)] text-[var(--text-h)]
                transition-all duration-200
                hover:border-[var(--accent)]
                hover:text-[var(--accent)]"
        >
            {theme === "dark" ? (
                <Sun size={19} />
            ) : (
                <Moon size={19} />
            )}
        </button>
    );
};
