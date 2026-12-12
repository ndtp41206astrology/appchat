import { Loader2, Search, Smile, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { StickerItem } from "../../../services/stickers";
import { useStickerPicker } from "../hooks/useStickerPicker";

interface StickerPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSticker: (sticker: StickerItem) => void;
}

export const StickerPicker = ({
  isOpen,
  onClose,
  onSelectSticker,
}: StickerPickerProps) => {
  const { t } = useTranslation();
  const {
    query,
    setQuery,
    stickers,
    isLoading,
    error,
    pickerRef,
    retryLoad,
  } = useStickerPicker({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div
      ref={pickerRef}
      className="absolute bottom-full left-0 mb-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] shadow-[var(--shadow)] p-3 z-40"
      role="dialog"
      aria-label={t("sticker.dialog_label")}
    >
      {/* Header & Search */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-h)]">
          <Smile size={15} className="text-[var(--accent)]" />
          <span>
            {query.trim() ? t("sticker.search_results") : t("sticker.popular")}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-[var(--text)] hover:bg-[var(--bg)] hover:text-[var(--text-h)] transition-colors"
          aria-label={t("sticker.close")}
        >
          <X size={15} />
        </button>
      </div>

      <div className="relative mb-2.5">
        <Search
          size={14}
          className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text)]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("sticker.search_placeholder")}
          className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[var(--bg)] text-[var(--text-h)] placeholder:text-[var(--text)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-border)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text)] hover:text-[var(--text-h)]"
            aria-label={t("sticker.clear_search")}
          >
            <X size={13} />
          </button>
        ) : null}
      </div>

      {/* Sticker Grid */}
      <div className="h-56 overflow-y-auto custom-scrollbar">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-xs text-[var(--text)]">
            <Loader2 size={20} className="animate-spin text-[var(--accent)]" />
            <span>{t("sticker.loading")}</span>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 px-3 text-center">
            <p className="text-xs text-red-500">{error}</p>
            <button
              type="button"
              onClick={retryLoad}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-[var(--accent)] text-white dark:text-slate-950 hover:opacity-90"
            >
              {t("sticker.retry")}
            </button>
          </div>
        ) : stickers.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-[var(--text)]">
            {t("sticker.no_results")}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {stickers.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                onClick={() => onSelectSticker(sticker)}
                title={sticker.title}
                className="group aspect-square rounded-xl bg-[var(--bg)] hover:bg-[var(--accent-bg)] border border-transparent hover:border-[var(--accent-border)] p-1.5 flex items-center justify-center overflow-hidden transition-all"
              >
                <img
                  src={sticker.previewUrl}
                  alt={sticker.title}
                  loading="lazy"
                  className="max-w-full max-h-full object-contain transition-transform group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-2 pt-1.5 border-t border-[var(--border)] flex items-center justify-between text-[10px] text-[var(--text)]">
        <span>{t("sticker.powered_by", { provider: "GIPHY" })}</span>
        <span>{t("sticker.click_to_send")}</span>
      </div>
    </div>
  );
};