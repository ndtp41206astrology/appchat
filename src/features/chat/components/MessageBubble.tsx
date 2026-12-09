import { useEffect, useState, type ReactNode } from "react";
import { Download, FileText, Forward, MoreHorizontal, Reply, Smile, Users, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ChatAttachment, ChatMessage } from "../types/chat";
import { parseStickerMessage } from "../utils/stickerMessage";

interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
  searchQuery?: string;
  onReply?: (message: ChatMessage) => void;
  onForward?: (message: ChatMessage) => void;
  onToggleReaction?: (message: ChatMessage, emoji: string) => void;
  onJumpToMessage?: (messageId: ChatMessage["id"]) => void;
  replyTargetExists?: boolean;
}

const formatTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value; // ép tg tin nhắn luôn ở dạng 24h

  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

const formatFileSize = (size?: number) => {
  if (size === undefined || !Number.isFinite(size)) return "";
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const isSafeAttachmentUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "cloudinary.com" ||
        url.hostname.endsWith(".cloudinary.com"))
    );
  } catch {
    return false;
  }
};

const isSafeStickerUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "giphy.com" || url.hostname.endsWith(".giphy.com"))
    );
  } catch {
    return false;
  }
};

const highlightMatches = (text: string, query: string): ReactNode => {
  const normalizedText = text.toLocaleLowerCase();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return text;

  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  while (matchIndex !== -1) {
    if (matchIndex > cursor) parts.push(text.slice(cursor, matchIndex));
    const end = matchIndex + normalizedQuery.length;
    parts.push(
      <mark className="message-highlight" key={`${matchIndex}-${end}`}>
        {text.slice(matchIndex, end)}
      </mark>,
    );
    cursor = end;
    matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
};

export const MessageBubble = ({
  message,
  currentUsername,
  conversationType,
  searchQuery = "",
  onReply,
  onForward,
  onToggleReaction,
  onJumpToMessage,
  replyTargetExists = false,
}: MessageBubbleProps) => {
  const { t } = useTranslation();
  const [expandedImage, setExpandedImage] = useState<ChatAttachment | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [expandedReactionEmoji, setExpandedReactionEmoji] = useState<string | null>(null);
  const [stickerFailed, setStickerFailed] = useState(false);

  const isMine = message.name === currentUsername;
  const attachments = message.attachments ?? [];
  const hasInvalidAttachments = attachments.some(
    (attachment) => !isSafeAttachmentUrl(attachment.url),
  );
  const quickReactions = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🎉", "🔥", "👏", "💯"];

  const parsedSticker = parseStickerMessage(message.mes);
  const isValidSticker =
    parsedSticker.isSticker &&
    Boolean(parsedSticker.url) &&
    isSafeStickerUrl(parsedSticker.url!);

  useEffect(() => {
    setStickerFailed(false);
  }, [message.mes]);

  return (
    <article id={`chat-message-${encodeURIComponent(String(message.id))}`} className={`message-row group relative ${isMine ? "message-row-mine" : ""}`}>
      <div
        className={`message-content ${isMine ? "message-content-mine" : ""}`}
      >
        {conversationType === 1 && !isMine ? (
          <span className="message-sender">{message.name}</span>
        ) : null}
        {message.forwardedFrom && (
          <span className="flex items-center gap-1 text-[10px] text-[var(--text-subtle)]">
            <Forward size={12} aria-hidden="true" />
            {t("chat.forwarded_from", {
              name: message.forwardedFrom.senderName,
              conversation: message.forwardedFrom.conversationName,
            })}
          </span>
        )}
        {message.replyTo && (
          <button
            type="button"
            disabled={!replyTargetExists}
            onClick={() => onJumpToMessage?.(message.replyTo!.id)}
            className="flex w-full max-w-full flex-col items-start gap-0.5 rounded-lg border-l-2 border-[var(--accent)] bg-[var(--surface-muted)] px-3 py-2 text-left text-xs text-[var(--text)] disabled:cursor-default"
            aria-label={replyTargetExists ? t("chat.reply_jump_to_original") : t("chat.reply_original_missing")}
          >
            <span className="font-semibold text-[var(--accent)]">{message.replyTo.name}</span>
            <span className="line-clamp-2 max-w-full break-words text-[var(--text-h)]">
              {message.replyTo.mes || (message.replyTo.attachments?.length ? t("chat.reply_attachment") : t("chat.reply_empty_original"))}
            </span>
            {!replyTargetExists && <span className="text-[10px] text-[var(--text-subtle)]">{t("chat.reply_original_missing")}</span>}
          </button>
        )}

        {parsedSticker.isSticker ? (
          isValidSticker && !stickerFailed ? (
            <div className="my-0.5 select-none">
              <img
                src={parsedSticker.url!}
                alt="Sticker"
                loading="lazy"
                onError={() => setStickerFailed(true)}
                className="max-w-[160px] max-h-[160px] w-auto h-auto object-contain rounded-xl"
              />
            </div>
          ) : (
            <span className="attachment-unavailable" role="status">
              Không tải được sticker.
            </span>
          )
        ) : message.mes ? (
          <p className="message-bubble">
            {highlightMatches(message.mes, searchQuery)}
          </p>
        ) : null}

        {attachments.length > 0 ? (
          <div className="message-attachments">
            {attachments.map((attachment, index) => {
              const key = `${attachment.url}-${index}`;
              if (!isSafeAttachmentUrl(attachment.url)) {
                return (
                  <span className="attachment-unavailable" role="status" key={key}>
                    {t("chat.attachment_unavailable", { name: attachment.name })}
                  </span>
                );
              }

              if (attachment.kind === "image") {
                return failedImages[attachment.url] ? (
                  <span className="attachment-unavailable" role="status" key={key}>
                    {t("chat.attachment_unavailable", { name: attachment.name })}
                  </span>
                ) : (
                  <button
                    className="message-image-button"
                    type="button"
                    key={key}
                    onClick={() => setExpandedImage(attachment)}
                    aria-label={t("chat.view_image", { name: attachment.name })}
                  >
                    <img
                      src={attachment.url}
                      alt={attachment.name}
                      onError={() =>
                        setFailedImages((current) => ({
                          ...current,
                          [attachment.url]: true,
                        }))
                      }
                    />
                  </button>
                );
              }

              return (
                <a
                  className="message-document-link"
                  href={attachment.url}
                  target="_blank"
                  rel="noreferrer"
                  download={attachment.name}
                  key={key}
                >
                  <span className="message-document-icon">
                    <FileText size={19} aria-hidden="true" />
                  </span>
                  <span className="message-document-info">
                    <strong>{attachment.name}</strong>
                    <small>
                      {[attachment.format.toUpperCase(), formatFileSize(attachment.size)]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </span>
                  <Download size={16} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        ) : null}
        {message.reactions?.some((reaction) => reaction.usernames.length > 0) && (
          <div className={`flex max-w-full flex-wrap gap-1.5 ${isMine ? "justify-end" : "justify-start"}`}>
            {message.reactions.filter((reaction) => reaction.usernames.length > 0).map((reaction) => {
              const isSelected = reaction.usernames.includes(currentUsername);
              const isExpanded = expandedReactionEmoji === reaction.emoji;
              const peopleLabel = t("chat.reaction_people", { emoji: reaction.emoji });
              return (
                <div key={reaction.emoji} className="relative inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--card-bg)] shadow-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedReactionEmoji(isExpanded ? null : reaction.emoji);
                      onToggleReaction?.(message, reaction.emoji);
                    }}
                    aria-label={t(isSelected ? "chat.reaction_remove" : "chat.reaction_add", { emoji: reaction.emoji })}
                    className={`inline-flex items-center gap-1.5 rounded-l-full px-2.5 py-1 text-xs transition ${isSelected ? "bg-[var(--accent-bg)] text-[var(--accent)]" : "text-[var(--text-h)] hover:bg-[var(--surface-muted)]"}`}
                  >
                    <span aria-hidden="true">{reaction.emoji}</span>
                    <span className="font-semibold tabular-nums">{reaction.usernames.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedReactionEmoji(isExpanded ? null : reaction.emoji)}
                    aria-label={peopleLabel}
                    title={peopleLabel}
                    className="grid size-7 place-items-center rounded-r-full pr-1 text-[var(--text-subtle)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--accent)]"
                  >
                    <Users size={12} aria-hidden="true" />
                  </button>
                  {isExpanded && (
                    <div role="tooltip" className="absolute bottom-full left-1/2 z-30 mb-2 max-h-36 min-w-36 max-w-56 -translate-x-1/2 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-2.5 text-xs text-[var(--text-h)] shadow-lg">
                      <p className="mb-1.5 font-semibold">{peopleLabel}</p>
                      <ul className="space-y-1 text-[var(--text)]">
                        {reaction.usernames.map((username) => <li key={username} className="truncate">{username}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {hasInvalidAttachments ? (
          <span className="attachment-warning" role="status">
            {t("chat.attachment_url_invalid")}
          </span>
        ) : null}

        <time className="message-time" dateTime={message.createAt}>
          {formatTime(message.createAt)}
        </time>
        {(onReply || onForward || onToggleReaction) && (
          <div className={`absolute -top-2 z-10 ${isMine ? "left-0" : "right-0"}`}>
            <button
              type="button"
              onClick={() => {
                setIsEmojiPickerOpen(false);
                setIsMenuOpen((open) => !open);
              }}
              aria-label={t("chat.message_actions")}
              aria-expanded={isMenuOpen}
              className="grid size-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--card-bg)] text-[var(--text)] shadow-sm transition hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
            >
              <MoreHorizontal size={17} aria-hidden="true" />
            </button>
            {isMenuOpen && (
              <div className={`absolute top-9 z-20 min-w-36 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-1.5 text-[var(--text-h)] shadow-lg ${isMine ? "left-0" : "right-0"}`}>
                {onReply && <button
                  type="button"
                  onClick={() => {
                    onReply(message);
                    setIsMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"
                >
                  <Reply size={14} aria-hidden="true" />
                  {t("chat.reply_action")}
                </button>}
                {onForward && (
                  <button
                    type="button"
                    onClick={() => {
                      onForward(message);
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"
                  >
                    <Forward size={14} aria-hidden="true" />
                    {t("chat.forward_action")}
                  </button>
                )}
                {onToggleReaction && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsEmojiPickerOpen((open) => !open);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"
                  >
                    <Smile size={14} aria-hidden="true" />
                    {t("chat.react_action")}
                  </button>
                )}
              </div>
            )}
            {isEmojiPickerOpen && onToggleReaction && (
              <div className={`absolute top-9 z-20 grid grid-cols-5 gap-1 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-2 shadow-lg ${isMine ? "left-0" : "right-0"}`} role="group" aria-label={t("chat.emoji_picker")}>
                {quickReactions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onToggleReaction(message, emoji);
                      setIsEmojiPickerOpen(false);
                    }}
                    aria-label={t("chat.react_with", { emoji })}
                    className="grid size-8 place-items-center rounded-lg text-lg transition hover:bg-[var(--accent-bg)]"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {expandedImage ? (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("chat.image_preview", { name: expandedImage.name })}
          onClick={(event) => {
            if (event.target === event.currentTarget) setExpandedImage(null);
          }}
        >
          <button
            className="image-lightbox-close"
            type="button"
            onClick={() => setExpandedImage(null)}
            aria-label={t("chat.close_image_preview")}
          >
            <X size={20} />
          </button>
          <img src={expandedImage.url} alt={expandedImage.name} />
        </div>
      ) : null}
    </article>
  );
};