export interface StickerItem {
  id: string;
  title: string;
  url: string;
  previewUrl: string;
  width?: number;
  height?: number;
}

interface GiphyImageVariant {
  url?: string;
  width?: string;
  height?: string;
}

interface GiphyStickerRaw {
  id: string;
  title?: string;
  images?: {
    fixed_height_small?: GiphyImageVariant;
    fixed_height?: GiphyImageVariant;
    fixed_width?: GiphyImageVariant;
    downsized?: GiphyImageVariant;
  };
}

interface GiphyApiResponse {
  data?: GiphyStickerRaw[];
}

const GIPHY_BASE_URL = "https://api.giphy.com/v1/stickers";

const getApiKey = (): string => {
  const key = import.meta.env.VITE_GIPHY_API_KEY;
  if (!key || !key.trim()) {
    throw new Error("Thiếu cấu hình VITE_GIPHY_API_KEY trong môi trường.");
  }
  return key.trim();
};

const mapGiphySticker = (item: GiphyStickerRaw): StickerItem | null => {
  const fixedHeight = item.images?.fixed_height;
  const fixedWidth = item.images?.fixed_width;
  const downsized = item.images?.downsized;
  const smallPreview = item.images?.fixed_height_small;

  const url = fixedHeight?.url || fixedWidth?.url || downsized?.url;
  if (!url) return null;

  const previewUrl = smallPreview?.url || url;
  const width = Number(fixedHeight?.width || fixedWidth?.width) || undefined;
  const height =
    Number(fixedHeight?.height || fixedWidth?.height) || undefined;

  return {
    id: item.id,
    title: item.title || "Sticker",
    url,
    previewUrl,
    width,
    height,
  };
};

const fetchStickers = async (
  endpoint: "trending" | "search",
  params: Record<string, string | number> = {},
): Promise<StickerItem[]> => {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({
    api_key: apiKey,
    limit: "24",
    rating: "pg-13",
  });

  Object.entries(params).forEach(([key, value]) => {
    if (String(value).trim() !== "") {
      searchParams.set(key, String(value));
    }
  });

  const response = await fetch(
    `${GIPHY_BASE_URL}/${endpoint}?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`Lỗi gọi GIPHY API (${response.status}).`);
  }

  const json = (await response.json()) as GiphyApiResponse;
  const list = Array.isArray(json.data) ? json.data : [];

  return list
    .map(mapGiphySticker)
    .filter((item): item is StickerItem => item !== null);
};

export const stickerService = {
  getTrending: (limit = 24): Promise<StickerItem[]> =>
    fetchStickers("trending", { limit }),

  search: (query: string, limit = 24): Promise<StickerItem[]> => {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      return fetchStickers("trending", { limit });
    }
    return fetchStickers("search", { q: cleanQuery, limit });
  },
};