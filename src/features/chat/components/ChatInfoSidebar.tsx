import { Ban, Bell, BellOff, LogOut, Search, Pencil, Check, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
} from "../types/chat";
import { ChatInfoSearch } from "./InforSiderBar/ChatInfoSearch.tsx";
import { ChatSharedItems } from "./InforSiderBar/ChatSharedItems.tsx";
import { useChatInfoSidebar } from "../hooks/useChatInfoSidebar";

export type {
  ChatInfoSidebarProps,
  ChatInfoTarget,
  ChatSharedItem,
  ChatSharedItemType,
};

export const ChatInfoSidebar = ({
  isOpen,
  target,
  mediaItems,
  fileItems,
  messages = [],
  searchQuery: externalQuery,
  onSearchQueryChange,
  onSelectSearchMessage,
  onClose,
  onToggleMute,
  onToggleBlock,
  blockError,
  onPreviewImage,
  onLeaveRoom,
  existingNames,
}: ChatInfoSidebarProps) => {
  const { t } = useTranslation();

  const {
    isDirectChat,
    isSearchView,
    query,
    setQuery,
    initials,
    resolvedStatusText,
    handleOpenSearch,
    handleCloseSearch,
    isConfirmOpen: isLeaveConfirmOpen,
    isLeaving: isLeavingRoom,
    error: leaveError,
    openConfirm: openLeaveConfirm,
    closeConfirm: closeLeaveConfirm,
    confirmLeaveRoom: handleConfirmLeaveRoom,
    isEditingName,
    draftName,
    setDraftName,
    startEditName,
    cancelEditName,
    saveEditName,
    displayName,
    nameError,
    setNameError,
    mediaItems: resolvedMediaItems,
    fileItems: resolvedFileItems,
  } = useChatInfoSidebar({
    messages,
    targetId: target?.id,
    name: target?.name,
    type: target?.type,
    statusText: target?.statusText,
    memberCount: target?.memberCount,
    mediaItems,
    fileItems,
    externalQuery,
    onSearchQueryChange,
    onLeaveRoom,
    onCloseSidebar: onClose,
    existingNames,
  });

  if (!isOpen || !target) {
    return null;
  }

  const muteLabel = target.isMuted
    ? isDirectChat
      ? t("chat.unmute")
      : t("chat.unmute_room")
    : isDirectChat
      ? t("chat.mute")
      : t("chat.mute_room");

  const searchLabel = isDirectChat
    ? t("chat.search_in_chat")
    : t("chat.search_in_room");

  return (
    <>
      <div
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden"
        aria-hidden="true"
      />

      <aside
        aria-label={t("chat.info_title")}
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
                {t("chat.info_title")}
              </h2>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="flex flex-col items-center px-4 pt-6 pb-5 text-center">
                <span className="relative grid size-20 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-2xl font-semibold text-[var(--accent)] select-none">
                  {initials}

                  {target.type === 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-0.5 bottom-0.5 size-4 rounded-full border-2 border-[var(--card-bg)] ${
                        target.isOnline ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                  )}
                </span>

                {isEditingName ? (
                  <div className="mt-3 w-full max-w-[240px]">
                    <div className="flex w-full items-center gap-1.5">
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => {
                          setDraftName(e.target.value);
                          if (nameError) setNameError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            saveEditName();
                          } else if (e.key === "Escape") {
                            e.preventDefault();
                            cancelEditName();
                          }
                        }}
                        placeholder={
                          isDirectChat
                            ? t("chat.nickname_placeholder")
                            : t("chat.room_name_placeholder")
                        }
                        autoFocus
                        style={{
                          backgroundColor: "var(--bg)",
                          borderColor: nameError ? "#f43f5e" : "var(--border)",
                          color: "var(--text-h)",
                        }}
                        className="min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-center text-sm font-semibold outline-none"
                      />
                      <button
                        type="button"
                        onClick={saveEditName}
                        aria-label={t("chat.save_name")}
                        title={t("common.save")}
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg)",
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-emerald-500 transition hover:opacity-85"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditName}
                        aria-label={t("common.cancel")}
                        title={t("common.cancel")}
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg)",
                          color: "var(--text)",
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition hover:opacity-85"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    {nameError && (
                      <p
                        role="alert"
                        className="mt-1 text-center text-[11px] text-rose-500 dark:text-rose-400"
                      >
                        {nameError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="relative mt-3 flex w-full max-w-[220px] items-center justify-center px-6">
                    <h3
                      style={{ color: "var(--text-h)" }}
                      className="truncate text-base font-semibold leading-snug"
                    >
                      {displayName}
                    </h3>
                    <button
                      type="button"
                      onClick={startEditName}
                      aria-label={
                        isDirectChat
                          ? t("chat.set_nickname")
                          : t("chat.rename_room")
                      }
                      title={
                        isDirectChat
                          ? t("chat.set_nickname")
                          : t("chat.rename_room")
                      }
                      style={{ color: "var(--text)" }}
                      className="absolute right-0 shrink-0 rounded-md p-1 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <p className="mt-0.5 text-xs">{resolvedStatusText}</p>

                <div className="mt-4 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={() => onToggleMute?.(target.id)}
                    aria-label={muteLabel}
                    title={muteLabel}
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
                        color: target.isMuted ? "var(--accent)" : "var(--text)",
                      }}
                      className="text-[11px] font-medium whitespace-nowrap"
                    >
                      {target.isMuted ? t("chat.unmute") : t("chat.mute")}
                    </span>
                  </button>

                  {isDirectChat && (
                    <button
                      type="button"
                      onClick={() => onToggleBlock?.(target.id)}
                      aria-label={t(
                        target.isBlocked
                          ? "chat.unblock_user"
                          : "chat.block_user",
                      )}
                      title={t(
                        target.isBlocked
                          ? "chat.unblock_user"
                          : "chat.block_user",
                      )}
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
                        {t(
                          target.isBlocked
                            ? "chat.unblock_user"
                            : "chat.block_user",
                        )}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenSearch}
                    aria-label={searchLabel}
                    title={searchLabel}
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
                      {t("chat.search")}
                    </span>
                  </button>

                  {!isDirectChat && (
                    <button
                      type="button"
                      onClick={openLeaveConfirm}
                      aria-label={t("chat.leave_room")}
                      title={t("chat.leave_room")}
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
                        {t("chat.leave_room")}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {isDirectChat && blockError && (
                <p
                  role="alert"
                  className="mx-4 mb-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300"
                >
                  {t(`chat.block_error_${blockError}`)}
                </p>
              )}
              {!isDirectChat && (
                <div
                  style={{ borderColor: "var(--border)" }}
                  className="border-b px-4 py-3.5"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <h4
                      style={{ color: "var(--text-h)" }}
                      className="text-xs font-semibold tracking-wide uppercase"
                    >
                      {t("chat.group_members", {
                        count: target.members?.length ?? target.memberCount ?? 0,
                        defaultValue: `Thành viên (${target.members?.length ?? target.memberCount ?? 0})`,
                      })}
                    </h4>
                  </div>

                  {target.members && target.members.length > 0 ? (
                    <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                      {target.members.map((member, idx) => {
                        const memberInitials =
                          member.name
                            .trim()
                            .split(/\s+/)
                            .map((p) => p[0])
                            .slice(-2)
                            .join("")
                            .toUpperCase() || "?";

                        return (
                          <li
                            key={member.id ?? `${member.name}-${idx}`}
                            className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-xs font-semibold text-[var(--accent)] select-none">
                              {memberInitials}
                            </span>
                            <span
                              style={{ color: "var(--text-h)" }}
                              className="truncate text-sm font-medium"
                            >
                              {member.name}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs opacity-70">
                      {t("chat.no_members", { defaultValue: "Chưa có danh sách thành viên" })}
                    </p>
                  )}
                </div>
              )}
              <ChatSharedItems
                key={target.id}
                mediaItems={resolvedMediaItems}
                fileItems={resolvedFileItems}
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
              {t("chat.leave_room_title")}
            </h3>
            <p className="mt-1 text-xs leading-relaxed">
              {t("chat.leave_room_confirm", { name: target.name })}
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
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirmLeaveRoom}
                disabled={isLeavingRoom}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isLeavingRoom ? t("chat.leaving_room") : t("chat.leave_room")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};