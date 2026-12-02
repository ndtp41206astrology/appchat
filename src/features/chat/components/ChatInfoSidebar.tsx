import { useEffect, useState } from "react";
import { Ban, Bell, BellOff, LogOut, Search } from "lucide-react";
import type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
} from "../types/chat";
import { ChatInfoSearch } from "./InforSiderBar/ChatInfoSearch.tsx";
import { ChatSharedItems } from "./InforSiderBar/ChatSharedItems.tsx";
import { useLeaveRoom } from "../hooks/useLeaveRoom";

export type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
};

export const ChatInfoSidebar = ({
  isOpen,
  target,
  mediaItems = [],
  fileItems = [],
  messages = [],
  searchQuery: externalQuery,
  onSearchQueryChange,
  onSelectSearchMessage,
  onClose,
  onToggleMute,
  onToggleBlock,
  onPreviewImage,
  onLeaveRoom,
}: ChatInfoSidebarProps) => {
  const [isSearchView, setIsSearchView] = useState(false);
  const [internalQuery, setInternalQuery] = useState("");

  const isDirectChat = target?.type === 0;

  const {
    isConfirmOpen: isLeaveConfirmOpen,
    isLeaving: isLeavingRoom,
    error: leaveError,
    openConfirm: openLeaveConfirm,
    closeConfirm: closeLeaveConfirm,
    confirmLeaveRoom: handleConfirmLeaveRoom,
  } = useLeaveRoom({
    roomName: target?.name,
    isDirectChat,
    onSuccess: (roomName) => {
      onLeaveRoom?.(roomName);
      onClose();
    },
  });

  const query = externalQuery ?? internalQuery;

  const setQuery = (val: string) => {
    if (onSearchQueryChange) {
      onSearchQueryChange(val);
    } else {
      setInternalQuery(val);
    }
  };

  useEffect(() => {
    setIsSearchView(false);
    if (!onSearchQueryChange) {
      setInternalQuery("");
    }
  }, [target?.id, onSearchQueryChange]);

  if (!isOpen || !target) {
    return null;
  }

  const initials = isDirectChat
    ? target.name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase() || "?"
    : "*";

  const resolvedStatusText =
    target.statusText ||
    (isDirectChat ? "Đang hoạt động" : `${target.memberCount ?? 3} thành viên`);

  const handleOpenSearch = () => setIsSearchView(true);

  const handleCloseSearch = () => {
    setIsSearchView(false);
    setQuery("");
  };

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
        className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-[90vw] flex-col border-l shadow-xl transition-transform duration-200 lg:relative lg:z-auto lg:w-80 lg:shrink-0 lg:shadow-none"
      >
        {isSearchView ? (
          <ChatInfoSearch
            messages={messages}
            query={query}
            onQueryChange={setQuery}
            onBack={handleCloseSearch}
            onClose={onClose}
            onSelectSearchMessage={onSelectSearchMessage}
          />
        ) : (
          <>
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
                <span className="relative grid size-20 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-2xl font-semibold text-[var(--accent)] select-none">
                  {initials}

                  {target.type === 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-0.5 bottom-0.5 size-4 rounded-full border-2 border-[var(--card-bg,var(--bg))] ${
                        target.isOnline ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                  )}
                </span>

                <h3
                  style={{ color: "var(--text-h)" }}
                  className="mt-3 max-w-full truncate text-base font-semibold"
                >
                  {target.name}
                </h3>
                <p className="mt-0.5 text-xs">{resolvedStatusText}</p>

                {isDirectChat ? (
                  <div className="mt-4 flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={() => onToggleMute?.(target.id)}
                      aria-label={
                        target.isMuted ? "Bật thông báo" : "Tắt thông báo"
                      }
                      title={target.isMuted ? "Bật thông báo" : "Tắt thông báo"}
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        style={{
                          backgroundColor: target.isMuted
                            ? "var(--accent-bg)"
                            : "var(--bg)",
                          borderColor: target.isMuted
                            ? "var(--accent-border)"
                            : "var(--border)",
                          color: target.isMuted
                            ? "var(--accent)"
                            : "var(--text-h)",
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
                        style={{
                          color: target.isMuted
                            ? "var(--accent)"
                            : "var(--text)",
                        }}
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
                          borderColor: target.isBlocked
                            ? undefined
                            : "var(--border)",
                          backgroundColor: target.isBlocked
                            ? undefined
                            : "var(--bg)",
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
                        style={{
                          color: target.isBlocked ? undefined : "var(--text)",
                        }}
                        className={`text-[11px] font-medium whitespace-nowrap ${
                          target.isBlocked
                            ? "text-rose-600 dark:text-rose-400"
                            : ""
                        }`}
                      >
                        {target.isBlocked ? "Unblock" : "Block"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenSearch}
                      aria-label="Tìm kiếm trong cuộc trò chuyện"
                      title="Tìm kiếm trong cuộc trò chuyện"
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        style={{
                          backgroundColor: "var(--bg)",
                          borderColor: "var(--border)",
                          color: "var(--text-h)",
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full border transition group-hover:opacity-90"
                      >
                        <Search className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span
                        style={{ color: "var(--text)" }}
                        className="text-[11px] font-medium whitespace-nowrap"
                      >
                        Search
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={() => onToggleMute?.(target.id)}
                      aria-label={
                        target.isMuted
                          ? "Bật thông báo phòng"
                          : "Tắt thông báo phòng"
                      }
                      title={
                        target.isMuted
                          ? "Bật thông báo phòng"
                          : "Tắt thông báo phòng"
                      }
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        style={{
                          backgroundColor: target.isMuted
                            ? "var(--accent-bg)"
                            : "var(--bg)",
                          borderColor: target.isMuted
                            ? "var(--accent-border)"
                            : "var(--border)",
                          color: target.isMuted
                            ? "var(--accent)"
                            : "var(--text-h)",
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
                        style={{
                          color: target.isMuted
                            ? "var(--accent)"
                            : "var(--text)",
                        }}
                        className="text-[11px] font-medium whitespace-nowrap"
                      >
                        {target.isMuted ? "Unmute" : "Mute"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenSearch}
                      aria-label="Tìm kiếm trong phòng chat"
                      title="Tìm kiếm trong phòng chat"
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        style={{
                          backgroundColor: "var(--bg)",
                          borderColor: "var(--border)",
                          color: "var(--text-h)",
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full border transition group-hover:opacity-90"
                      >
                        <Search className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span
                        style={{ color: "var(--text)" }}
                        className="text-[11px] font-medium whitespace-nowrap"
                      >
                        Search
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={openLeaveConfirm}
                      aria-label="Rời phòng"
                      title="Rời phòng"
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg)",
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full border text-rose-500 transition group-hover:opacity-90 dark:text-rose-400"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-medium whitespace-nowrap text-rose-500 dark:text-rose-400">
                        Rời phòng
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <ChatSharedItems
                key={target.id}
                mediaItems={mediaItems}
                fileItems={fileItems}
                onPreviewImage={onPreviewImage}
              />
            </div>
          </>
        )}
      </aside>

      {isLeaveConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeLeaveConfirm}
        >
          <div
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border)",
              color: "var(--text)",
              boxShadow: "var(--shadow)",
            }}
            className="w-full max-w-sm rounded-xl border p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              style={{ color: "var(--text-h)" }}
              className="text-base font-semibold"
            >
              Rời phòng chat
            </h3>
            <p className="mt-1 text-xs leading-relaxed">
              Bạn có chắc chắn muốn rời khỏi phòng{" "}
              <span
                style={{ color: "var(--text-h)" }}
                className="font-semibold"
              >
                "{target.name}"
              </span>{" "}
              không?
            </p>

            {leaveError && (
              <p className="mt-2.5 text-xs font-medium text-red-500 dark:text-red-400">
                {leaveError}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeLeaveConfirm}
                disabled={isLeavingRoom}
                style={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }}
                className="rounded-lg border px-3.5 py-2 text-sm font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmLeaveRoom}
                disabled={isLeavingRoom}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isLeavingRoom ? "Đang rời..." : "Rời phòng"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};