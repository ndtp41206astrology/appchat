import {Download, FileText, Forward, MoreHorizontal, Reply, Smile, Users, X,} from "lucide-react";
import type { MessageBubbleViewProps } from "../hooks/useMessageBubble";
import EmojiPicker from "emoji-picker-react";
import { splitTextByMentions } from "../../../utils/mention";
import { parseCallHistory } from "../utils/callHistory.ts";
import { CallHistoryMessage } from "./CallHistoryMessage.tsx";

const SYSTEM_PREFIX = "[SYSTEM]";
const quickReactions = [
  "👍",
  "❤️",
  "😂",
  "😮",
];

const getMultiImageGridClass = (count: number) => {
  if (count === 2 || count === 4) {
    return "grid w-full max-w-[300px] grid-cols-2 gap-1 overflow-hidden rounded-xl";
  }
  return "grid w-full max-w-[330px] grid-cols-3 gap-1 overflow-hidden rounded-xl";
};

export const MessageBubble = ({
  t,
  message,
  isMine,
  conversationType,
  showSender,
  time,
  textParts,
  isSticker,
  stickerUrl,
  stickerFailed,
  markStickerFailed,
  attachments,
  hasInvalidAttachments,
  expandedImage,
  openImage,
  closeImage,
  markImageFailed,
  handleLightboxClick,
  onReply,
  onForward,
  onToggleReaction,
  isMenuOpen,
  setIsMenuOpen,
  isEmojiPickerOpen,
  setIsEmojiPickerOpen,
  currentUsername,
  expandedReactionEmoji,
  setExpandedReactionEmoji,
  onJumpToMessage,
  replyTargetExists,
  onCallBack,
}: MessageBubbleViewProps) => {
  const messageId = `chat-message-${encodeURIComponent(String(message.id))}`;
  const callHistory = parseCallHistory(message.mes);
  const handleReaction = (data: { emoji: string }) => {
    onToggleReaction?.(message, data.emoji);
    setIsEmojiPickerOpen(false);
  };
  if (
    callHistory &&
    message.type === 0 &&
    callHistory.caller === message.name &&
    callHistory.receiver === message.to
  ) {
    return (
      <article
        id={messageId}
        className={`message-row ${
          isMine ? "message-row-mine" : ""
        }`}
      >
        <div
          className={`message-content ${
            isMine ? "message-content-mine" : ""
          }`}
        >
          <CallHistoryMessage
            history={callHistory}
            isMine={isMine}
            onCallBack={onCallBack}
          />

          <time
            className="message-time"
            dateTime={message.createAt}
          >
            {time}
          </time>
        </div>
      </article>
    );
  }

  if (message.mes?.startsWith(SYSTEM_PREFIX)) {
    return (
      <div
        id={messageId}
        className="my-2 text-center text-xs text-slate-400 select-none dark:text-slate-500"
      >
        {message.mes.slice(SYSTEM_PREFIX.length).trim()}
      </div>
    );
  }

  const validImageAttachments = attachments.filter(
    ({ attachment, isSafe, hasFailed }) =>
      isSafe && attachment.kind === "image" && !hasFailed,
  );

  const otherAttachments = attachments.filter(
    ({ attachment, isSafe, hasFailed }) =>
      !isSafe || attachment.kind !== "image" || hasFailed,
  );

  const isSingleImage = validImageAttachments.length === 1;

  return (
    <article
      id={messageId}
      className={`message-row group relative ${isMine ? "message-row-mine" : ""}`}
    >
      <div
        className={`message-content relative w-fit ${isMine ? "message-content-mine" : ""}`}
      >
        {showSender && <span className="message-sender">{message.name}</span>}

        {/* Tin nhắn chuyển tiếp */}
        {message.forwardedFrom && (
          <span className="flex items-center gap-1 text-[10px] text-[var(--text-subtle)]">
            <Forward size={12} aria-hidden="true" />

            {t("chat.forwarded_from", {
              name: message.forwardedFrom.senderName,
              conversation: message.forwardedFrom.conversationName,
            })}
          </span>
        )}

        {/* Tin nhắn trả lời */}
        {message.replyTo && (
          <button
            type="button"
            disabled={!replyTargetExists}
            onClick={() => onJumpToMessage?.(message.replyTo!.id)}
            className="flex w-full max-w-full flex-col items-start gap-0.5 rounded-lg border-l-2 border-[var(--accent)] bg-[var(--surface-muted)] px-3 py-2 text-left text-xs text-[var(--text)] disabled:cursor-default"
            aria-label={
              replyTargetExists
                ? t("chat.reply_jump_to_original")
                : t("chat.reply_original_missing")
            }
          >
            <span className="font-semibold text-[var(--accent)]">
              {message.replyTo.name}
            </span>

            <span className="line-clamp-2 max-w-full break-words text-[var(--text-h)]">
              {message.replyTo.mes ||
                (message.replyTo.attachments?.length
                  ? t("chat.reply_attachment")
                  : t("chat.reply_empty_original"))}
            </span>

            {!replyTargetExists && (
              <span className="text-[10px] text-[var(--text-subtle)]">
                {t("chat.reply_original_missing")}
              </span>
            )}
          </button>
        )}

        {isSticker ? (
          stickerUrl && !stickerFailed ? (
            <div className="my-0.5 select-none">
              <img
                src={stickerUrl}
                alt="Sticker"
                loading="lazy"
                onError={markStickerFailed}
                className="max-h-[160px] max-w-[160px] w-auto h-auto rounded-xl object-contain"
              />
            </div>
          ) : (
            <span className="attachment-unavailable" role="status">
              Không tải được sticker.
            </span>
          )
        ) : message.mes ? (
          <p className="message-bubble">
            {textParts.map((part, index) => {
              if (part.highlight) {
                return (
                  <mark className="message-highlight" key={index}>
                    {part.text}
                  </mark>
                );
              }
              if (conversationType === 1) {
                return splitTextByMentions(part.text).map((seg, segIdx) =>
                  seg.isMention ? (
                    <span
                      key={`${index}-${segIdx}`}
                      className={`font-semibold ${
                        isMine
                          ? "text-cyan-100 underline decoration-cyan-200/70 underline-offset-2 dark:text-sky-300 dark:decoration-transparent"
                          : "text-sky-700 dark:text-sky-400"
                      }`}
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <span key={`${index}-${segIdx}`}>{seg.text}</span>
                  ),
                );
              }
              return part.text;
            })}
          </p>
        ) : null}

        {attachments.length > 0 && (
          <div className="message-attachments">
            {validImageAttachments.length > 0 && (
              <div
                className={
                  isSingleImage
                    ? "w-fit max-w-full"
                    : getMultiImageGridClass(validImageAttachments.length)
                }
              >
                {validImageAttachments.map(({ attachment, key }) => (
                  <button
                    key={key}
                    type="button"
                    className={
                      isSingleImage
                        ? "message-image-button w-fit max-w-full !p-0 overflow-hidden bg-transparent"
                        : "group relative aspect-square w-full overflow-hidden bg-[var(--surface-muted)]"
                    }
                    aria-label={t("chat.view_image", {
                      name: attachment.name,
                    })}
                    onClick={() => openImage(attachment)}
                  >
                    <img
                      src={attachment.url}
                      alt={attachment.name}
                      loading={isSingleImage ? undefined : "lazy"}
                      className={
                        isSingleImage
                          ? "block w-auto max-w-[min(100%,320px)] max-h-[260px] h-auto object-contain"
                          : "h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      }
                      onError={() => markImageFailed(attachment.url)}
                    />
                  </button>
                ))}
              </div>
            )}

            {otherAttachments.map(
              ({ attachment, key, isSafe, hasFailed, fileInfo }) => {
                if (!isSafe || (attachment.kind === "image" && hasFailed)) {
                  return (
                    <span
                      className="attachment-unavailable"
                      role="status"
                      key={key}
                    >
                      {t("chat.attachment_unavailable", {
                        name: attachment.name,
                      })}
                    </span>
                  );
                }

                if (attachment.kind === "audio") {
                  return (
                    <div key={key} className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2">
                      <span className="shrink-0 text-xs font-medium text-[var(--text-h)]">{t("chat.voice_message")}</span>
                      <audio controls preload="metadata" src={attachment.url} className="h-9 min-w-0 max-w-full" aria-label={t("chat.voice_message")} />
                    </div>
                  );
                }
                if (attachment.kind === "video") {
                  return (
                    <div
                      key={key}
                      className="w-fit max-w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]"
                    >
                      <video
                        controls
                        preload="metadata"
                        playsInline
                        src={attachment.url}
                        aria-label={attachment.name}
                        className="block w-auto max-w-[min(100%,340px)] max-h-[260px] object-contain"
                      />
                    </div>
                  );
                }
                return (
                  <a
                    key={key}
                    className="message-document-link"
                    href={attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    download={attachment.name}
                  >
                    <span className="message-document-icon">
                      <FileText size={19} aria-hidden="true" />
                    </span>
                    <span className="message-document-info">
                      <strong>{attachment.name}</strong>
                      <small>{fileInfo}</small>
                    </span>
                    <Download size={16} aria-hidden="true" />
                  </a>
                );
              },
            )}
          </div>
        )}
        {/* Hiển thị cảm xúc */}
        {message.reactions?.some(
          (reaction) => reaction.usernames.length > 0,
        ) && (
          <div
            className={`flex max-w-full flex-wrap gap-1.5 ${isMine ? "justify-end" : "justify-start"}`}
          >
            {message.reactions
              .filter((reaction) => reaction.usernames.length > 0)
              .map((reaction) => {
                const isSelected = reaction.usernames.includes(currentUsername);
                const isExpanded = expandedReactionEmoji === reaction.emoji;
                const peopleLabel = t("chat.reaction_people", {
                  emoji: reaction.emoji,
                });
                return (
                  <div
                    key={reaction.emoji}
                    className="relative inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--card-bg)] shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedReactionEmoji(
                          isExpanded ? null : reaction.emoji,
                        );
                        onToggleReaction?.(message, reaction.emoji);
                      }}
                      aria-label={t(
                        isSelected
                          ? "chat.reaction_remove"
                          : "chat.reaction_add",
                        { emoji: reaction.emoji },
                      )}
                      className={`inline-flex items-center gap-1.5 rounded-l-full px-2.5 py-1 text-xs transition ${isSelected ? "bg-[var(--accent-bg)] text-[var(--accent)]" : "text-[var(--text-h)] hover:bg-[var(--surface-muted)]"}`}
                    >
                      <span aria-hidden="true">{reaction.emoji}</span>
                      <span className="font-semibold tabular-nums">
                        {reaction.usernames.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedReactionEmoji(
                          isExpanded ? null : reaction.emoji,
                        )
                      }
                      aria-label={peopleLabel}
                      title={peopleLabel}
                      className="grid size-7 place-items-center rounded-r-full pr-1 text-[var(--text-subtle)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--accent)]"
                    >
                      <Users size={12} aria-hidden="true" />
                    </button>
                    {isExpanded && (
                      <div
                        role="tooltip"
                        className="absolute bottom-full left-1/2 z-30 mb-2 max-h-36 min-w-36 max-w-56 -translate-x-1/2 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-2.5 text-xs text-[var(--text-h)] shadow-lg"
                      >
                        <p className="mb-1.5 font-semibold">{peopleLabel}</p>
                        <ul className="space-y-1 text-[var(--text)]">
                          {reaction.usernames.map((username) => (
                            <li key={username} className="truncate">
                              {username}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        {hasInvalidAttachments && (
          <span className="attachment-warning" role="status">
            {t("chat.attachment_url_invalid")}
          </span>
        )}

        <time className="message-time" dateTime={message.createAt}>
          {time}
        </time>
        {(onReply || onForward || onToggleReaction) && (
          <div className={`absolute top-1/2 z-30 flex -translate-y-1/2 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card-bg)] p-1 text-[var(--text)] shadow-md opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 ${isMine ? "right-full mr-2" : "left-full ml-2"}`}>
            {onReply && <button type="button" onClick={() => onReply(message)} aria-label={t("chat.reply_action")} title={t("chat.reply_action")} className="grid size-8 place-items-center rounded-full transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"><Reply size={16} aria-hidden="true" /></button>}
            {onForward && <button type="button" onClick={() => onForward(message)} aria-label={t("chat.forward_action")} title={t("chat.forward_action")} className="grid size-8 place-items-center rounded-full transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)]"><Forward size={16} aria-hidden="true" /></button>}
            {onToggleReaction && <button
              type="button"
              onClick={() => {
                setIsEmojiPickerOpen(false);
                setIsMenuOpen((open) => !open);
              }}
              aria-label={t("chat.message_actions")}
              aria-expanded={isMenuOpen}
              className="grid size-8 place-items-center rounded-full transition hover:bg-[var(--accent-bg)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <MoreHorizontal size={17} aria-hidden="true" />
            </button>}
            {isMenuOpen && (
              <div
                className="absolute left-1/2 top-full z-40 mt-2 min-w-36 -translate-x-1/2 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-1.5 text-[var(--text-h)] shadow-lg"
              >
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
              <div className="absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[90vw] -translate-x-1/2 rounded-2xl shadow-lg">
                <EmojiPicker
                  reactionsDefaultOpen
                  allowExpandReactions
                  reactions={quickReactions}
                  onReactionClick={handleReaction}
                  onEmojiClick={handleReaction}
                  width="min(320px, 90vw)"
                  height={360}
                  previewConfig={{ showPreview: false }}
                  searchPlaceHolder="Tìm cảm xúc..."
                />
              </div>
            )}
          </div>
        )}
      </div>

      {expandedImage && (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("chat.image_preview", { name: expandedImage.name })}
          onClick={handleLightboxClick}
        >
          <button
            className="image-lightbox-close"
            type="button"
            onClick={closeImage}
            aria-label={t("chat.close_image_preview")}
          >
            <X size={20} />
          </button>
          <img src={expandedImage.url} alt={expandedImage.name} />
        </div>
      )}
    </article>
  );
};