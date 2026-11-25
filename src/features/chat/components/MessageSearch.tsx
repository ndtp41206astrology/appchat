import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { MessageSearchProps } from "../types/chat.ts";

export const MessageSearch = ({
  query,
  resultCount,
  onQueryChange,
}: MessageSearchProps) => {
  const { t } = useTranslation();

  return (
    <div className="px-4 pt-2.5 pb-1">
      <div
        role="search"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border)",
          color: "var(--text)",
        }}
        className="flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2 transition focus-within:border-[var(--accent-border)]"
      >
        <Search
          size={16}
          aria-hidden="true"
          style={{ color: "var(--text)" }}
          className="shrink-0 opacity-80"
        />

        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={t("chat.search_placeholder")}
          aria-label={t("chat.search_label")}
          style={{ color: "var(--text-h)" }}
          className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:opacity-70"
        />

        {query ? (
          <>
            <span
              aria-live="polite"
              style={{
                color: "var(--accent)",
                backgroundColor: "var(--accent-bg)",
                borderColor: "var(--accent-border)",
              }}
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap"
            >
              {resultCount === 0
                ? t("chat.search_no_results_short")
                : t("chat.search_result_count", { count: resultCount })}
            </span>

            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label={t("chat.search_clear")}
              style={{ color: "var(--text)" }}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-transparent transition hover:border-[var(--border)] hover:bg-[var(--bg)] hover:text-[var(--text-h)]"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
};