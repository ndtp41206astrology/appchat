import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { stickerService, type StickerItem } from "../../../services/stickers";

interface UseStickerPickerOptions {
  isOpen: boolean;
  onClose: () => void;
}

export const useStickerPicker = ({
  isOpen,
  onClose,
}: UseStickerPickerOptions) => {
  const { t } = useTranslation();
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
            err instanceof Error ? err.message : t("sticker.load_error"),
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
  }, [isOpen, query, reloadTick, t]);

  const retryLoad = () => setReloadTick((prev) => prev + 1);

  return {
    query,
    setQuery,
    stickers,
    isLoading,
    error,
    pickerRef,
    retryLoad,
  };
};