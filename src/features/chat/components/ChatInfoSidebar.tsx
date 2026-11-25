import React from "react";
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
        className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-[90vw] flex-col border-l border-slate-200 bg-white text-slate-900 shadow-xl transition-transform duration-200 lg:static lg:z-auto lg:w-80 lg:shrink-0 lg:shadow-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800">
          <h2 className="text-sm font-semibold">Thông tin cuộc trò chuyện</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông tin cuộc trò chuyện"
            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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

            <h3 className="mt-3 max-w-full truncate text-base font-semibold text-slate-900 dark:text-white">
              {target.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {resolvedStatusText}
            </p>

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
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      target.isMuted
                        ? "border-amber-300 bg-amber-100 text-amber-700"
                        : "border-indigo-200 bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100"
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {target.isMuted ? (
                        <>
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                          <path d="M18.63 13A17.89 17.89 0 0 1 18 8" />
                          <path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14" />
                          <path d="M18 8a6 6 0 0 0-9.33-5" />
                          <line x1="2" y1="2" x2="22" y2="22" />
                        </>
                      ) : (
                        <>
                          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </>
                      )}
                    </svg>
                  </span>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      target.isMuted ? "text-amber-700" : "text-slate-600"
                    }`}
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
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      target.isBlocked
                        ? "border-rose-300 bg-rose-100 text-rose-700"
                        : "border-rose-200 bg-rose-50 text-rose-600 group-hover:bg-rose-100"
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                    </svg>
                  </span>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      target.isBlocked ? "text-rose-700" : "text-slate-600"
                    }`}
                  >
                    {target.isBlocked ? "Unblock" : "Block"}
                  </span>
                </button>
              </div>
            )}
          </div>

          <section className="border-t border-slate-200/80 px-4 py-4 dark:border-slate-800">
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Shared Media
              </h4>
              {mediaItems.length > 0 && (
                <button
                  type="button"
                  onClick={openAllMedia}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View All ({mediaItems.length})
                </button>
              )}
            </div>

            {previewMedia.length === 0 ? (
              <p className="py-1 text-xs text-slate-400">
                Chưa có hình ảnh nào được chia sẻ.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {previewMedia.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPreviewImage?.(item)}
                    className="group relative aspect-square overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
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

          <section className="border-t border-slate-200/80 px-4 py-4 dark:border-slate-800">
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Shared Files
              </h4>
              {fileItems.length > 0 && (
                <button
                  type="button"
                  onClick={openAllFiles}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View All ({fileItems.length})
                </button>
              )}
            </div>

            {previewFiles.length === 0 ? (
              <p className="py-1 text-xs text-slate-400">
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
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        DOC
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
                          {file.name}
                        </p>
                        {file.sizeLabel && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
          <div className="absolute inset-0 z-10 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <h4 className="text-sm font-semibold">
                {viewAllMode === "media"
                  ? `All Media (${mediaItems.length})`
                  : `All Files (${fileItems.length})`}
              </h4>
              <button
                type="button"
                onClick={closeViewAll}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-800"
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
                      className="aspect-square overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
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
                        className="block rounded-xl border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                      >
                        <p className="truncate font-medium">{file.name}</p>
                        {file.sizeLabel && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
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