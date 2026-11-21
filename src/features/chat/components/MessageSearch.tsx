import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

interface MessageSearchProps {
  query: string;
  resultCount: number;
  onQueryChange: (query: string) => void;
}

export const MessageSearch = ({
  query,
  resultCount,
  onQueryChange,
}: MessageSearchProps) => {
  const { t } = useTranslation();

  return (
    <div className="message-search" role="search">
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={t("chat.search_placeholder")}
        aria-label={t("chat.search_label")}
      />
      {query ? (
        <>
          <span className="message-search-count" aria-live="polite">
            {resultCount === 0
              ? t("chat.search_no_results_short")
              : t("chat.search_result_count", { count: resultCount })}
          </span>
          <button
            type="button"
            className="message-search-clear"
            onClick={() => onQueryChange("")}
            aria-label={t("chat.search_clear")}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </>
      ) : null}
    </div>
  );
};
