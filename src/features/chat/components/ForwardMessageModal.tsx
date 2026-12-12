import { useEffect } from "react";
import { Check, FileText, Image, Mic2, Search, Send, UserRound, Users, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ChatMessage, Conversation } from "../types/chat";

const isSafeCloudinaryUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "cloudinary.com" || url.hostname.endsWith(".cloudinary.com"));
  } catch {
    return false;
  }
};

interface ForwardMessageModalProps {
  message: ChatMessage | null;
  conversations: Conversation[];
  searchQuery: string;
  selectedKeys: string[];
  onSearchChange: (query: string) => void;
  onToggleRecipient: (conversation: Conversation) => void;
  onConfirm: () => boolean;
  onClose: () => void;
}

export const ForwardMessageModal = ({
  message,
  conversations,
  searchQuery,
  selectedKeys,
  onSearchChange,
  onToggleRecipient,
  onConfirm,
  onClose,
}: ForwardMessageModalProps) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (!message) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [message, onClose]);

  if (!message) return null;

  const hasContent = Boolean(message.mes.trim() || message.attachments?.length);

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="forward-message-title"
        className="flex max-h-[min(90dvh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] text-[var(--text)] shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 id="forward-message-title" className="font-semibold text-[var(--text-h)]">{t("chat.forward_title")}</h2>
            <p className="mt-0.5 text-xs text-[var(--text-subtle)]">{t("chat.forward_select_recipients")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("chat.close_forward")} className="grid size-9 place-items-center rounded-full transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-h)]">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="border-b border-[var(--border)] px-5 py-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">{t("chat.forward_preview")}</p>
          <p className="mb-1.5 text-xs font-medium text-[var(--text-subtle)]">{t("chat.forwarded_preview_sender", { name: message.name })}</p>
          <div className="max-h-28 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm">
            {message.mes.trim() && <p className="whitespace-pre-wrap break-words text-[var(--text-h)]">{message.mes}</p>}
            {message.attachments?.map((attachment, index) => (
              <div key={`${attachment.url}-${index}`} className="mt-1 flex min-w-0 items-center gap-2 text-xs text-[var(--text)]">
                {attachment.kind === "image" && isSafeCloudinaryUrl(attachment.url)
                  ? <img src={attachment.url} alt="" className="size-9 rounded-md object-cover" />
                  : attachment.kind === "image" ? <Image size={14} /> : attachment.kind === "audio" ? <Mic2 size={14} /> : <FileText size={14} />}
                {attachment.kind === "audio" && isSafeCloudinaryUrl(attachment.url) && <audio controls preload="none" src={attachment.url} aria-label={t("chat.voice_message")} className="h-7 w-28" />}
                <span className="truncate">{attachment.name}</span>
              </div>
            ))}
            {!hasContent && <p className="text-xs text-[var(--danger)]">{t("chat.forward_invalid_message")}</p>}
          </div>
          {message.forwardedFrom && (
            <p className="mt-1.5 text-[11px] text-[var(--text-subtle)]">
              {t("chat.forward_original_source", { name: message.forwardedFrom.senderName, conversation: message.forwardedFrom.conversationName })}
            </p>
          )}
        </div>

        <div className="p-4 pb-2 sm:px-5">
          <label className="relative block">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
            <input
              value={searchQuery}
              onChange={(event) => onSearchChange(event.currentTarget.value)}
              placeholder={t("chat.forward_search_placeholder")}
              aria-label={t("chat.forward_search_placeholder")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-h)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--accent)]"
            />
          </label>
          <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-subtle)]">
            <span>{t("chat.forward_conversations")}</span>
            <span>{t("chat.forward_selected_count", { count: selectedKeys.length })}</span>
          </div>
        </div>

        <ul className="min-h-24 flex-1 space-y-1 overflow-y-auto px-4 pb-3 sm:px-5" aria-label={t("chat.forward_conversations")}>
          {conversations.map((conversation) => {
            const selected = selectedKeys.includes(`${conversation.type}-${conversation.name}`);
            return (
              <li key={`${conversation.type}-${conversation.name}`}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggleRecipient(conversation)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${selected ? "border-[var(--accent-border)] bg-[var(--accent-bg)]" : "border-transparent hover:bg-[var(--surface-muted)]"}`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-[var(--accent)]">
                    {conversation.type === 1 ? <Users size={16} /> : <UserRound size={16} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--text-h)]">{conversation.name}</span>
                  <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${selected ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] text-transparent"}`}>
                    <Check size={13} aria-hidden="true" />
                  </span>
                </button>
              </li>
            );
          })}
          {conversations.length === 0 && <li className="py-8 text-center text-sm text-[var(--text-subtle)]">{t(searchQuery.trim() ? "chat.forward_no_search_results" : "chat.forward_no_conversations")}</li>}
        </ul>

        <footer className="flex justify-end gap-2 border-t border-[var(--border)] px-4 py-3 sm:px-5">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-muted)]">{t("chat.forward_cancel")}</button>
          <button
            type="button"
            disabled={!hasContent || selectedKeys.length === 0}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send size={15} aria-hidden="true" />
            {t("chat.forward_action")}
          </button>
        </footer>
      </section>
    </div>
  );
};
