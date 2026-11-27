import { useEffect, useRef, useState } from "react";
import { Loader2, Search, Smile, X } from "lucide-react";
import { stickerService, type StickerItem } from "../../../services/stickers"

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
  const [query, setQuery] = useState("");
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        pickerRef.current &&
        !pickerRef.current.contains(target) &&
        !target.closest('[data-sticker-toggle="true"]')
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError("");

      try {
        const trimmed = query.trim();
        const items = trimmed
          ? await stickerService.search(trimmed, 24)
          : await stickerService.getTrending(24);

        if (!cancelled) {
          setStickers(items);
        }
      } catch (err) {
        if (!cancelled) {
          setStickers([]);
          setError(
            err instanceof Error
              ? err.message
              : "Không tải được danh sách sticker.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, query, reloadTick]);

  if (!isOpen) return null;

  return (
    <div
      ref={pickerRef}
      className="mb-2 w-80 sm:w-96 rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] shadow-[var(--shadow)] p-3 z-40"
      role="dialog"
      aria-label="Sticker Picker"
    >
      {/* Header & Search */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-h)]">
          <Smile size={15} className="text-[var(--accent)]" />
          <span>{query.trim() ? "Kết quả sticker" : "Sticker phổ biến"}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-[var(--text)] hover:bg-[var(--bg)] hover:text-[var(--text-h)] transition-colors"
          aria-label="Đóng Sticker Picker"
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
          placeholder="Tìm sticker theo từ khóa..."
          className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[var(--bg)] text-[var(--text-h)] placeholder:text-[var(--text)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-border)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text)] hover:text-[var(--text-h)]"
            aria-label="Xóa từ khóa"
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
            <span>Đang tải sticker...</span>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 px-3 text-center">
            <p className="text-xs text-red-500">{error}</p>
            <button
              type="button"
              onClick={() => setReloadTick((prev) => prev + 1)}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-[var(--accent)] text-white dark:text-slate-950 hover:opacity-90"
            >
              Thử lại
            </button>
          </div>
        ) : stickers.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-[var(--text)]">
            Không tìm thấy sticker phù hợp.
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
        <span>Powered by GIPHY</span>
        <span>Bấm để gửi ngay</span>
      </div>
    </div>
  );
};