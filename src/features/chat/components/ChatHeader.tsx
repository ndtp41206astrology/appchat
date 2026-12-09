import { ArrowLeft, PanelRight, Users } from "lucide-react";
import type { ChatHeaderProps } from "../types/chat";
import { getStatusText } from "../../chat/utils/statusText";
import { useTranslation } from "react-i18next";

export const ChatHeader = ({
  name,
  type,
  roomMembers,
  isInfoOpen = false,
  onToggle,
  onBack,
  presence = "idle",
}: ChatHeaderProps) => {
  const { t } = useTranslation();
  const isGroup = type === 1;
  const isOnline = presence === "online";
  const memberCount = isGroup ? roomMembers?.length : undefined;
  const statusText = getStatusText(type, presence, t, memberCount);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <header className="flex min-h-[68px] min-w-0 shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--card-bg,var(--bg))] px-4 py-2.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={t("chat.back_to_conversations")}
            className="grid size-10 shrink-0 place-items-center rounded-xl text-[var(--text)] transition hover:bg-[var(--bg)] hover:text-[var(--text-h)] md:hidden"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
        )}
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-xl font-bold text-[var(--bg)]"
        >
          {isGroup ? <Users size={20} /> : initials || "?"}
        </span>

        <div className="min-w-0">
          <h2 className="truncate text-2sm font-semibold text-[var(--text-h)] ">
            {name}
          </h2>

          {statusText && (
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text)]">
              {!isGroup && (
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${
                    isOnline ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                />
              )}
              {statusText}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isInfoOpen}
        aria-label="Thông tin cuộc trò chuyện"
        className={`inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-xl border px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-3 ${
          isInfoOpen
            ? "border-[var(--accent-border)] bg-[var(--accent-bg)] text-[var(--accent)]"
            : "border-transparent text-[var(--text)] hover:border-[var(--border)] hover:bg-[var(--bg)] hover:text-[var(--text-h)]"
        }`}
      >
        <PanelRight size={18} aria-hidden="true" />
      </button>
    </header>
  );
};
