import { Play } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChatSharedItem } from "../../types/chat.ts";

interface ChatSharedItemsProps {
  mediaItems: ChatSharedItem[];
  fileItems: ChatSharedItem[];
  onPreviewImage?: (item: ChatSharedItem) => void;
}

const MediaTile = ({
  item,
  onSelect,
  showHoverZoom = false,
}: {
  item: ChatSharedItem;
  onSelect?: (item: ChatSharedItem) => void;
  showHoverZoom?: boolean;
}) => {
  const isVideo = item.type === "video";

  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      style={{ backgroundColor: "var(--bg)" }}
      className="group relative aspect-square overflow-hidden rounded-lg"
      title={item.name}
    >
      {isVideo ? (
        <>
          <video
            src={item.url}
            preload="metadata"
            muted
            playsInline
            className={`pointer-events-none h-full w-full object-cover ${
              showHoverZoom
                ? "transition-transform duration-200 group-hover:scale-105"
                : ""
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 bottom-1.5 grid size-5 place-items-center rounded-full bg-black/65 text-white"
          >
            <Play size={10} fill="currentColor" />
          </span>
        </>
      ) : (
        <img
          src={item.url}
          alt={item.name}
          loading="lazy"
          className={`h-full w-full object-cover ${
            showHoverZoom
              ? "transition-transform duration-200 group-hover:scale-105"
              : ""
          }`}
        />
      )}
    </button>
  );
};

export const ChatSharedItems = ({
  mediaItems,
  fileItems,
  onPreviewImage,
}: ChatSharedItemsProps) => {
  const { t } = useTranslation();
  const [viewAllMode, setViewAllMode] = useState<"media" | "files" | null>(
    null,
  );
  const previewMedia = mediaItems.slice(0, 6);
  const previewFiles = fileItems.slice(0, 4);

  return (
    <>
      <section
        style={{ borderColor: "var(--border)" }}
        className="border-t px-4 py-4"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h4 className="text-xs font-semibold tracking-wide uppercase">
            {t("chat.shared_media")}
          </h4>
          {mediaItems.length > 0 && (
            <button
              type="button"
              onClick={() => setViewAllMode("media")}
              style={{ color: "var(--accent)" }}
              className="text-xs font-medium hover:underline"
            >
              {t("chat.view_all", { count: mediaItems.length })}
            </button>
          )}
        </div>

        {previewMedia.length === 0 ? (
          <p className="py-1 text-xs opacity-75">
            {t("chat.no_shared_media")}
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {previewMedia.map((item) => (
              <MediaTile
                key={item.id}
                item={item}
                onSelect={onPreviewImage}
                showHoverZoom
              />
            ))}
          </div>
        )}
      </section>

      <section
        style={{ borderColor: "var(--border)" }}
        className="border-t px-4 py-4"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h4 className="text-xs font-semibold tracking-wide uppercase">
            {t("chat.shared_files")}
          </h4>
          {fileItems.length > 0 && (
            <button
              type="button"
              onClick={() => setViewAllMode("files")}
              style={{ color: "var(--accent)" }}
              className="text-xs font-medium hover:underline"
            >
              {t("chat.view_all", { count: fileItems.length })}
            </button>
          )}
        </div>

        {previewFiles.length === 0 ? (
          <p className="py-1 text-xs opacity-75">
            {t("chat.no_shared_files")}
          </p>
        ) : (
          <ul className="space-y-2">
            {previewFiles.map((file) => (
              <li key={file.id}>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  download={file.name}
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg)",
                  }}
                  className="flex items-center gap-2.5 rounded-xl border px-3 py-2 transition hover:opacity-90"
                >
                  <span
                    style={{
                      backgroundColor: "var(--accent-bg)",
                      color: "var(--accent)",
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold"
                  >
                    DOC
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      style={{ color: "var(--text-h)" }}
                      className="truncate text-xs font-medium"
                    >
                      {file.name}
                    </p>
                    {file.sizeLabel && (
                      <p className="text-[11px] opacity-80">{file.sizeLabel}</p>
                    )}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {viewAllMode && (
        <div
          style={{ backgroundColor: "var(--card-bg)" }}
          className="absolute inset-0 z-10 flex flex-col"
        >
          <div
            style={{ borderColor: "var(--border)" }}
            className="flex h-14 shrink-0 items-center justify-between border-b px-4"
          >
            <h4
              style={{ color: "var(--text-h)" }}
              className="text-sm font-semibold"
            >
              {viewAllMode === "media"
                ? t("chat.all_media", { count: mediaItems.length })
                : t("chat.all_files", { count: fileItems.length })}
            </h4>
            <button
              type="button"
              onClick={() => setViewAllMode(null)}
              style={{
                color: "var(--accent)",
                backgroundColor: "var(--accent-bg)",
              }}
              className="rounded-lg px-2.5 py-1 text-xs font-medium transition hover:opacity-90"
            >
              {t("chat.back")}
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {viewAllMode === "media" ? (
              <div className="grid grid-cols-3 gap-2">
                {mediaItems.map((item) => (
                  <MediaTile
                    key={item.id}
                    item={item}
                    onSelect={onPreviewImage}
                  />
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {fileItems.map((file) => (
                  <li key={file.id}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      download={file.name}
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg)",
                      }}
                      className="block rounded-xl border px-3 py-2 text-xs transition hover:opacity-90"
                    >
                      <p
                        style={{ color: "var(--text-h)" }}
                        className="truncate font-medium"
                      >
                        {file.name}
                      </p>
                      {file.sizeLabel && (
                        <p className="mt-0.5 text-[11px] opacity-80">
                          {file.sizeLabel}
                        </p>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
};