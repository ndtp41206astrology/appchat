import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

export const LanguageToggle = () => {
  const { i18n } = useTranslation();

  const isEn = (i18n.resolvedLanguage || i18n.language).startsWith("en");

  const toggleLanguage = () => {
    void i18n.changeLanguage(isEn ? "vi" : "en");
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label="Chuyển đổi ngôn ngữ"
      title="Change language"
      className="
        group flex h-10 items-center gap-2.5
        rounded-xl border border-[var(--border)]
        bg-[var(--card-bg)] px-3
        text-[var(--text-h)]
        shadow-sm
        transition-all duration-200
        hover:border-[var(--accent-border)]
        hover:bg-[var(--accent-bg)]
        active:scale-95
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--accent)]
      "
    >
      <Languages
        size={18}
        strokeWidth={1.8}
        className="text-[var(--accent)] transition-transform duration-200 group-hover:scale-110"
      />

      <span className="text-sm font-medium">
        {isEn ? "English" : "Tiếng Việt"}
      </span>

      <span
        className="
          rounded-md bg-[var(--accent-bg)]
          px-1.5 py-0.5
          text-[11px] font-bold
          text-[var(--accent)]
        "
      >
        {isEn ? "EN" : "VI"}
      </span>
    </button>
  );
};
