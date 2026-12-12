import { useEffect } from "react";
import { BellRing, UserRound, Users, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {IncomingChatNotification} from "../types/chat.ts";

interface IncomingMessageToastProps {
  notification: IncomingChatNotification | null;
  onDismiss: () => void;
}

export const IncomingMessageToast = ({
  notification,
  onDismiss,
}: IncomingMessageToastProps) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (!notification) return;
    const timeout = window.setTimeout(onDismiss, 5500);
    return () => window.clearTimeout(timeout);
  }, [notification, onDismiss]);

  if (!notification) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-2xl border-[5px] p-4 shadow-xl"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--accent-border)",
        color: "var(--text)",
      }}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-[var(--accent)]">
        <BellRing size={17} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[var(--text-h)]">
          {t(notification.conversationType === 1 ? "chat.notification_group_from" : "chat.notification_personal_from", { name: notification.senderName })}
        </p>
        <p className="mt-1 line-clamp-2 break-words text-xs">
          {notification.preview}
        </p>
        <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-[var(--text)]/70">
          {notification.conversationType === 1 ? <Users size={12} aria-hidden="true" /> : <UserRound size={12} aria-hidden="true" />}
          <span>{t(notification.conversationType === 1 ? "chat.notification_group_label" : "chat.notification_personal_label")}</span>
          <span aria-hidden="true">·</span>
          {notification.conversationName}
        </p>
      </div>
      <button
        className="rounded-lg p-1 text-[var(--text)] transition hover:bg-[var(--accent-bg)]"
        type="button"
        onClick={onDismiss}
        aria-label={t("chat.dismiss_notification")}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
};
