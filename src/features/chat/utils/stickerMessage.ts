const STICKER_PREFIX = "[STICKER]";

export interface ParsedStickerMessage {
  isSticker: boolean;
  url: string | null;
  rawText: string;
}

export const encodeStickerMessage = (url: string): string => {
  return `${STICKER_PREFIX}${url.trim()}`;
};

export const isStickerMessage = (mes?: string | null): boolean => {
  if (!mes) return false;
  return mes.trim().startsWith(STICKER_PREFIX);
};

export const parseStickerMessage = (
  mes?: string | null,
): ParsedStickerMessage => {
  const rawText = mes ?? "";
  const trimmed = rawText.trim();

  if (!trimmed.startsWith(STICKER_PREFIX)) {
    return {
      isSticker: false,
      url: null,
      rawText,
    };
  }

  const url = trimmed.slice(STICKER_PREFIX.length).trim();
  if (!url) {
    return {
      isSticker: false,
      url: null,
      rawText,
    };
  }

  return {
    isSticker: true,
    url,
    rawText,
  };
};