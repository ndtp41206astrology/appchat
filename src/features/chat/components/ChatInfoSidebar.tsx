import React from "react";
import { Ban, Bell, BellOff } from "lucide-react";
import { useChatInfoSidebar } from "../hooks/useChatInfoSidebar";
import type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
} from "../types/chat";

export type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
};

export const ChatInfoSidebar: React.FC<ChatInfoSidebarProps> = ({
  isOpen,
  target,
  mediaItems = [],
  fileItems = [],
  onClose,
  onToggleMute,
  onToggleBlock,
  onPreviewImage,
}) => {
  const {
    viewAllMode,
    isDirectChat,
    initials,
    resolvedStatusText,
    previewMedia,
    previewFiles,
    openAllMedia,
    openAllFiles,
    closeViewAll,
  } = useChatInfoSidebar({
    targetId: target?.id,
    name: target?.name,
    type: target?.type,
    statusText: target?.statusText,
    memberCount: target?.memberCount,
    mediaItems,
    fileItems,
  });

  if (!isOpen || !target) {
    return null;
  }
  
  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden"
        aria-hidden="true"
      />

      <aside
        aria-label="Thông tin cuộc trò chuyện"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border)",
          color: "var(--text)",
        }}
        className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-[90vw] flex-col border-l shadow-xl transition-transform duration-200 lg:static lg:z-auto lg:w-80 lg:shrink-0 lg:shadow-none"
      >
        <div
          style={{ borderColor: "var(--border)" }}
          className="flex h-14 shrink-0 items-center justify-between border-b px-4"
        >
          <h2
            style={{ color: "var(--text-h)" }}
            className="text-sm font-semibold"
          >
            Thông tin cuộc trò chuyện
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông tin cuộc trò chuyện"
            style={{ color: "var(--text)" }}
            className="rounded-lg px-2 py-1 text-xs font-medium transition hover:opacity-80"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col items-center px-4 pt-6 pb-5 text-center">
            <span
              className={`avatar avatar-${target.avatarIndex} flex h-20 w-20 items-center justify-center rounded-full text-2xl font-semibold select-none`}
            >
              {initials}
            </span>

            <h3
              style={{ color: "var(--text-h)" }}
              className="mt-3 max-w-full truncate text-base font-semibold"
            >
              {target.name}
            </h3>
            <p className="mt-0.5 text-xs">{resolvedStatusText}</p>

            {isDirectChat && (
              <div className="mt-4 flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => onToggleMute?.(target.id)}
                  aria-label={target.isMuted ? "Bật thông báo" : "Tắt thông báo"}
                  title={target.isMuted ? "Bật thông báo" : "Tắt thông báo"}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span
                    style={{
                      backgroundColor: target.isMuted ? "var(--accent-bg)" : "var(--bg)",
                      borderColor: target.isMuted
                        ? "var(--accent-border)"
                        : "var(--border)",
                      color: target.isMuted ? "var(--accent)" : "var(--text-h)",
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full border transition group-hover:opacity-90"
                  >
                    {target.isMuted ? (
                      <BellOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    style={{ color: target.isMuted ? "var(--accent)" : "var(--text)" }}
                    className="text-[11px] font-medium whitespace-nowrap"
                  >
                    {target.isMuted ? "Unmute" : "Mute"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBlock?.(target.id)}
                  aria-label={target.isBlocked ? "Bỏ chặn" : "Chặn"}
                  title={target.isBlocked ? "Bỏ chặn" : "Chặn"}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span
                    style={{
                      borderColor: target.isBlocked ? undefined : "var(--border)",
                      backgroundColor: target.isBlocked ? undefined : "var(--bg)",
                    }}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      target.isBlocked
                        ? "border-rose-300 bg-rose-500/15 text-rose-600 dark:border-rose-400/50 dark:text-rose-400"
                        : "text-rose-500 dark:text-rose-400"
                    }`}
                  >
                    <Ban className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    style={{ color: target.isBlocked ? undefined : "var(--text)" }}
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      target.isBlocked ? "text-rose-600 dark:text-rose-400" : ""
                    }`}
                  >
                    {target.isBlocked ? "Unblock" : "Block"}
                  </span>
                </button>
              </div>
            )}
          </div>

          <section
            style={{ borderColor: "var(--border)" }}
            className="border-t px-4 py-4"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="text-xs font-semibold tracking-wide uppercase">
                Shared Media
              </h4>
              {mediaItems.length > 0 && (
                <button
                  type="button"
                  onClick={openAllMedia}
                  style={{ color: "var(--accent)" }}
                  className="text-xs font-medium hover:underline"
                >
                  View All ({mediaItems.length})
                </button>
              )}
            </div>

            {previewMedia.length === 0 ? (
              <p className="py-1 text-xs opacity-75">
                Chưa có hình ảnh nào được chia sẻ.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {previewMedia.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPreviewImage?.(item)}
                    style={{ backgroundColor: "var(--bg)" }}
                    className="group relative aspect-square overflow-hidden rounded-lg"
                    title={item.name}
                  >
                    <img
                      src={item.url}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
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
                Shared Files
              </h4>
              {fileItems.length > 0 && (
                <button
                  type="button"
                  onClick={openAllFiles}
                  style={{ color: "var(--accent)" }}
                  className="text-xs font-medium hover:underline"
                >
                  View All ({fileItems.length})
                </button>
              )}
            </div>

            {previewFiles.length === 0 ? (
              <p className="py-1 text-xs opacity-75">
                Chưa có tài liệu nào được chia sẻ.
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
                          <p className="text-[11px] opacity-80">
                            {file.sizeLabel}
                          </p>
                        )}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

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
                  ? `All Media (${mediaItems.length})`
                  : `All Files (${fileItems.length})`}
              </h4>
              <button
                type="button"
                onClick={closeViewAll}
                style={{
                  color: "var(--accent)",
                  backgroundColor: "var(--accent-bg)",
                }}
                className="rounded-lg px-2.5 py-1 text-xs font-medium transition hover:opacity-90"
              >
                Back
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {viewAllMode === "media" ? (
                <div className="grid grid-cols-3 gap-2">
                  {mediaItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onPreviewImage?.(item)}
                      style={{ backgroundColor: "var(--bg)" }}
                      className="aspect-square overflow-hidden rounded-lg"
                      title={item.name}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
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
      </aside>
    </>
  );
};