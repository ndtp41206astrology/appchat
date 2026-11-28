import { useEffect, useState } from "react";
import { Ban, Bell, BellOff, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
} from "../types/chat";
import { ChatInfoSearch } from "./InforSiderBar/ChatInfoSearch.tsx";
import { ChatSharedItems } from "./InforSiderBar/ChatSharedItems.tsx";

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
  blockedUsers = [],
  blockError,
  onUnblockUser,
  onPreviewImage,
}: ChatInfoSidebarProps) => {
  const { t } = useTranslation();
  const [isSearchView, setIsSearchView] = useState(false);
  const [internalQuery, setInternalQuery] = useState("");

  const query = externalQuery !== undefined ? externalQuery : internalQuery;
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

  const isDirectChat = target.type === 0;
  const nameParts = target.name.trim().split(/\s+/);
  const initials = isDirectChat
    ? nameParts
        .slice(-2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase() || "?"
    : "*";
  const resolvedStatusText =
    target.statusText ||
    (isDirectChat ? "Đang hoạt động" : `${target.memberCount ?? 3} thành viên`);

  const handleOpenSearch = () => {
    setIsSearchView(true);
  };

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

                {isDirectChat && (
                  <div className="mt-4 flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={() => onToggleMute?.(target.id)}
                      aria-label={t(target.isMuted ? "chat.unmute_notifications" : "chat.mute_notifications")}
                      title={t(target.isMuted ? "chat.unmute_notifications" : "chat.mute_notifications")}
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
                        {t(target.isMuted ? "chat.unmute_notifications" : "chat.mute_notifications")}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBlock?.(target.id)}
                      aria-label={t(target.isBlocked ? "chat.unblock_user" : "chat.block_user")}
                      title={t(target.isBlocked ? "chat.unblock_user" : "chat.block_user")}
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
                        {t(target.isBlocked ? "chat.unblock_user" : "chat.block_user")}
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
                )}
              </div>

              {isDirectChat && blockError && (
                <p role="alert" className="mx-4 mb-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                  {t(`chat.block_error_${blockError}`)}
                </p>
              )}

              {isDirectChat && blockedUsers.length > 0 && (
                <section className="border-t px-4 py-4" style={{ borderColor: "var(--border)" }}>
                  <h3 className="mb-2 text-sm font-semibold" style={{ color: "var(--text-h)" }}>{t("chat.blocked_users")}</h3>
                  <ul className="space-y-2">
                    {blockedUsers.map((username) => (
                      <li key={username} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2" style={{ borderColor: "var(--border)" }}>
                        <span className="min-w-0 truncate text-sm">{username}</span>
                        <button type="button" onClick={() => void onUnblockUser?.(username)} className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-bg)]">
                          {t("chat.unblock_user")}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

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
    </>
  );
};
