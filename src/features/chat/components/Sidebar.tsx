import React from "react";
import { useSidebar } from "../hooks/useSidebar";
import { ContactSkeleton } from "./ContactSkeleton";
import { ConversationItem } from "./ConversationItem";
import { useTranslation } from "react-i18next";
import { CreateRoomModal } from "../components/CreateRoomModal";
import { JoinRoomModal } from "../components/JoinRoomModal";
export const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const {
    activeTab,
    activeConversationId,
    counts,
    filteredConversations,
    isLoading,
    isLoggingOut,
    searchKeyword,
    theme,
    currentLanguage,
    isSettingsOpen,
    settingsRef,
    isCreateRoomModalOpen,
    newRoomName,
    createRoomError,
    isCreatingRoom,
    openCreateRoomModal,
    closeCreateRoomModal,
    updateNewRoomName,
    submitCreateRoom,
    isJoinRoomModalOpen,
    joinRoomName,
    joinRoomError,
    isJoiningRoom,
    openJoinRoomModal,
    closeJoinRoomModal,
    updateJoinRoomName,
    submitJoinRoom,
    selectTab,
    selectConversation,
    updateSearchKeyword,
    handleStartNewChat,
    toggleSettings,
    toggleTheme,
    toggleLanguage,
    handleLogout,
    currentUserDisplayName,
    currentUserInitials,
  } = useSidebar();

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-[var(--card-bg)] border-r border-[var(--border)] flex flex-col h-full select-none text-[var(--text)] transition-colors">
      {/* Header Sidebar & Nút tạo phòng */}
      <div className="p-4 space-y-4 border-b border-[var(--border)]">
      <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text-h)] shrink-0">
            {t("sidebar.title")}
          </h2>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openJoinRoomModal}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 whitespace-nowrap shrink-0 bg-[var(--bg)] hover:opacity-90 text-[var(--text-h)] border border-[var(--border)] text-[11px] font-semibold rounded-xl transition-opacity"
            >
              <svg
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
              <span>{t("sidebar.join_room", "Vào phòng")}</span>
            </button>

            <button
              type="button"
              onClick={openCreateRoomModal}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 whitespace-nowrap shrink-0 bg-[var(--accent)] hover:opacity-90 text-slate-950 text-[11px] font-semibold rounded-xl transition-opacity"
            >
              <svg
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              <span>{t("sidebar.create_room")}</span>
            </button>
          </div>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="relative">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => updateSearchKeyword(e.target.value)}
            placeholder={t("sidebar.search_placeholder")}
            className="w-full pl-9 pr-4 py-2 bg-[var(--bg)] text-[var(--text-h)] placeholder:text-[var(--text)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-border)] focus:bg-[var(--card-bg)] transition-all"
          />
        </div>

        {/* Tab điều hướng */}
        <div className="flex bg-[var(--bg)] border border-[var(--border)] p-1 rounded-xl text-xs font-semibold text-[var(--text)]">
          <button
            onClick={() => selectTab("all")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "all"
                ? "bg-[var(--card-bg)] text-[var(--accent)] shadow-sm font-bold"
                : "hover:text-[var(--text-h)]"
            }`}
          >
            {t("sidebar.tab_all")} ({counts.all})
          </button>
          <button
            onClick={() => selectTab("personal")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "personal"
                ? "bg-[var(--card-bg)] text-[var(--accent)] shadow-sm font-bold"
                : "hover:text-[var(--text-h)]"
            }`}
          >
            {t("sidebar.tab_personal")} ({counts.personal})
          </button>
          <button
            onClick={() => selectTab("group")}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === "group"
                ? "bg-[var(--card-bg)] text-[var(--accent)] shadow-sm font-bold"
                : "hover:text-[var(--text-h)]"
            }`}
          >
            {t("sidebar.tab_group")} ({counts.group})
          </button>
        </div>
      </div>

      {/* Danh sách hội thoại */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {isLoading ? (
          <ContactSkeleton />
        ) : filteredConversations.length > 0 ? (
          filteredConversations.map((item) => (
            <ConversationItem
              key={item.name}
              item={item}
              isSelected={activeConversationId === item.name}
              onSelect={() => selectConversation(item.name)}
            />
          ))
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center p-4">
            {searchKeyword.trim() !== "" ? (
              <>
                <p className="text-sm text-[var(--text)] mb-3">
                  {t("sidebar.no_chat_with")}{" "}
                  <span className="font-bold text-[var(--text-h)]">
                    "{searchKeyword.trim()}"
                  </span>
                </p>
                <button
                  onClick={handleStartNewChat}
                  className="px-4 py-2 bg-[var(--accent)] hover:opacity-90 text-white dark:text-slate-950 text-xs font-semibold rounded-xl transition-all shadow-[var(--shadow)]"
                >
                  {t("sidebar.chat_with")} {searchKeyword.trim()}
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-[var(--accent-bg)] text-[var(--accent)] rounded-full flex items-center justify-center mb-3">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-[var(--text-h)]">
                  {t("sidebar.empty_title")}
                </p>
                <p className="text-xs text-[var(--text)] mt-1">
                  {t("sidebar.empty_desc")}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Footer Sidebar: Avatar User bên trái, Bánh răng bên phải & Pop-up Menu */}
      <div
        ref={settingsRef}
        className="relative p-3 border-t border-[var(--border)] bg-[var(--card-bg)]"
      >
        {isSettingsOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-[var(--shadow)] p-1.5 z-50 space-y-1">
            {/* Chỉnh Light / Dark mode */}
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-[var(--text-h)] hover:bg-[var(--bg)] rounded-xl transition-colors"
            >
              <div className="flex items-center gap-2.5">
                {theme === "dark" ? (
                  <svg
                    className="w-4 h-4 text-[var(--accent)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4 text-[var(--accent)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                    />
                  </svg>
                )}
                <span>{t("sidebar.theme")}</span>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent)]">
                {theme === "dark"
                  ? t("sidebar.theme_dark")
                  : t("sidebar.theme_light")}
              </span>
            </button>

            {/* Chỉnh ngôn ngữ */}
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-[var(--text-h)] hover:bg-[var(--bg)] rounded-xl transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <svg
                  className="w-4 h-4 text-[var(--accent)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                  />
                </svg>
                <span>{t("sidebar.language")}</span>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent)] uppercase">
                {currentLanguage?.startsWith("en") ? "EN" : "VI"}
              </span>
            </button>

            <div className="my-1 border-t border-[var(--border)]" />

            {/* Đăng xuất */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>{t("sidebar.logout")}</span>
            </button>
          </div>
        )}

        {/* nút bấm mở Settings */}
        <button
          type="button"
          onClick={toggleSettings}
          disabled={isLoggingOut}
          aria-label={t("sidebar.settings")}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isSettingsOpen
              ? "bg-[var(--accent-bg)] text-[var(--accent)]"
              : "text-[var(--text-h)] hover:bg-[var(--bg)]"
          }`}
        >
          {/* avatar chữ viết tắt và tên user */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-xs font-bold text-[var(--accent)] select-none">
              {currentUserInitials}
            </span>
            <span className="truncate">{currentUserDisplayName}</span>
          </div>

          {/* settings  và mũi tên hướng lên */}
          <div className="flex items-center gap-1.5 shrink-0">
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                isSettingsOpen
                  ? "rotate-90 text-[var(--accent)]"
                  : "text-[var(--text)]"
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <svg
              className={`w-4 h-4 text-[var(--text)] transition-transform ${
                isSettingsOpen ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 15l7-7 7 7"
              />
            </svg>
          </div>
        </button>
      </div>
      <CreateRoomModal
        isOpen={isCreateRoomModalOpen}
        roomName={newRoomName}
        error={createRoomError}
        isSubmitting={isCreatingRoom}
        onChangeRoomName={updateNewRoomName}
        onSubmit={submitCreateRoom}
        onClose={closeCreateRoomModal}
      />

      <JoinRoomModal
        isOpen={isJoinRoomModalOpen}
        roomName={joinRoomName}
        error={joinRoomError}
        isSubmitting={isJoiningRoom}
        onChangeRoomName={updateJoinRoomName}
        onSubmit={submitJoinRoom}
        onClose={closeJoinRoomModal}
      />
    </aside>
  );
};
