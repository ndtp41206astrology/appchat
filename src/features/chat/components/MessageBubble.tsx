import {
    CheckCheck,
    Download,
    FileText,
    Forward,
    MoreVertical,
    Reply,
    Smile, Undo2,
    Users,
    X,
} from "lucide-react";
import type {MessageBubbleViewProps} from "../hooks/useMessageBubble";
import EmojiPicker from "emoji-picker-react";
import {splitTextByMentions} from "../../../utils/mention";
import {parseCallHistory} from "../utils/callHistory.ts";
import {CallHistoryMessage} from "./CallHistoryMessage.tsx";
import {RecallMessageModal} from "./RecallMessageModal.tsx";

const SYSTEM_PREFIX = "[SYSTEM]";
const quickReactions = [
    "👍",
    "❤️",
    "😂",
    "😮",
];
const actionButton = `
  grid size-9 place-items-center
  rounded-full border border-[var(--border)]
  bg-[var(--card-bg)] text-[var(--text-h)]
  shadow-sm cursor-pointer
  transition-all duration-150
  hover:bg-[var(--accent-bg)]
  hover:text-[var(--accent)]
  active:scale-90
`;

const menuItem = `
  flex w-full items-center
  rounded-lg px-3 py-2.5
  text-left text-sm font-medium
  text-[var(--text-h)]
  cursor-pointer transition-colors
  hover:bg-[var(--accent-bg)]
`;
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
                                  canRecall,
                                  isRecallOpen,
                                  recallError,
                                  openRecall,
                                  closeRecall,
                                  confirmRecall,
                                  canEdit,
                                  isEditing,
                                  editText,
                                  setEditText,
                                  editError,
                                  openEdit,
                                  cancelEdit,
                                  confirmEdit,
                                canPin,
                                handlePin,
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

    if (message.isRecalled) {
        return (
            <article
                id={messageId}
                className={`message-row ${
                    isMine ? "message-row-mine" : ""
                }`}
            >
                <div
                    className={`message-content w-fit ${
                        isMine ? "message-content-mine" : ""
                    }`}
                >
                    <div className="flex items-center gap-2
                    rounded-2xl border border-[var(--border)]
                    bg-transparent px-4 py-2.5
                    text-xs italic text-[var(--text-subtle)]">

                        <Undo2 size={14}/>

                        <span>
                       {isMine
                           ? t("chat.recalled_by_you")
                           : t("chat.recalled_by_user", {name: message.name})}
                    </span>
                    </div>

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

    return (
        <article
            id={messageId}
            className={`message-row group relative
        ${isMine ? "message-row-mine" : ""}
        ${isMenuOpen || isEmojiPickerOpen ? "z-50" : "hover:z-20"}
      `}
        >
            <div
                className={`message-content relative w-fit ${isMine ? "message-content-mine" : ""}`}
            >
                {showSender && <span className="message-sender">{message.name}</span>}

                {/* Tin nhắn chuyển tiếp */}
                {message.forwardedFrom && (
                    <span className="flex items-center gap-1 text-[10px] text-[var(--text-subtle)]">
            <Forward size={12} aria-hidden="true"/>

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
             {message.replyTo.isRecalled
                 ? t("chat.message_recalled")
                 : message.replyTo.mes ||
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
                                alt={t("chat.sticker_alt")}
                                loading="lazy"
                                onError={markStickerFailed}
                                className="max-h-[160px] max-w-[160px] w-auto h-auto rounded-xl object-contain"
                            />
                        </div>
                    ) : (
                        <span className="attachment-unavailable" role="status">
           {t("chat.sticker_load_error")}
            </span>
                    )
                ) : isEditing ? (
                        <div className="w-72 max-w-full rounded-2xl
        border border-[var(--accent)]
        bg-[var(--card-bg)] p-3 shadow-sm">

          <textarea
              autoFocus
              rows={3}
              value={editText}
              onChange={(event) =>
                  setEditText(event.target.value)
              }
              onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;

                  if (event.key === "Escape") {
                      cancelEdit();
                  }

                  if (
                      event.key === "Enter" &&
                      !event.shiftKey
                  ) {
                      event.preventDefault();
                      confirmEdit();
                  }
              }}
              aria-label={t("chat.edit_action")}
              className="w-full resize-none bg-transparent
                text-sm leading-6 text-[var(--text-h)]
                outline-none"
          />

                            {editError && (
                                <p className="mb-2 text-xs text-red-500">
                                    {t("chat.edit_error")}
                                </p>
                            )}

                            <div className="mt-2 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="rounded-xl px-4 py-2
                    text-xs font-medium text-[var(--text)]
                    hover:bg-[var(--surface-muted)]"
                                >
                                    {t("chat.cancel")}
                                </button>

                                <button
                                    type="button"
                                    onClick={confirmEdit}
                                    disabled={!editText.trim()}
                                    className="rounded-xl bg-[var(--accent)]
                    px-4 py-2 text-xs font-medium text-white
                    transition hover:opacity-90
                    disabled:cursor-not-allowed
                    disabled:opacity-40"
                                >
                                    {t("chat.save")}
                                </button>
                            </div>
                        </div>
                    )
                    : message.mes ? (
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
                                                    className="font-semibold text-sky-600 dark:text-sky-400"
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
                        {attachments.map(
                            ({attachment, key, isSafe, hasFailed, fileInfo}) => {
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

                                if (attachment.kind === "image") {
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            className="message-image-button w-fit max-w-full !p-0 overflow-hidden bg-transparent"
                                            aria-label={t("chat.view_image", {
                                                name: attachment.name,
                                            })}
                                            onClick={() => openImage(attachment)}
                                        >
                                            <img
                                                src={attachment.url}
                                                alt={attachment.name}
                                                className="block w-auto max-w-[min(100%,320px)] max-h-[260px] h-auto object-contain"
                                                onError={() => markImageFailed(attachment.url)}
                                            />
                                        </button>
                                    );
                                }

                                if (attachment.kind === "audio") {
                                    return (
                                        <div key={key}
                                             className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2">
                                            <span
                                                className="shrink-0 text-xs font-medium text-[var(--text-h)]">{t("chat.voice_message")}</span>
                                            <audio controls preload="metadata" src={attachment.url}
                                                   className="h-9 min-w-0 max-w-full"
                                                   aria-label={t("chat.voice_message")}/>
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
                      <FileText size={19} aria-hidden="true"/>
                    </span>
                                        <span className="message-document-info">
                      <strong>{attachment.name}</strong>
                      <small>{fileInfo}</small>
                    </span>
                                        <Download size={16} aria-hidden="true"/>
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
                                                {emoji: reaction.emoji},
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
                                            <Users size={12} aria-hidden="true"/>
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

                <div className="flex flex items-end gap-1">
                  {message.isEdited && (
                      <span className="text-[10px] italic
            text-[var(--text-subtle)]">
            {t("chat.edited")}
        </span>
                  )}
                    <time className="message-time" dateTime={message.createAt}>
                        {time}
                    </time>

                    {isMine && message.isSeen && (
                        <div className="flex items-center gap-1
            text-[11px] text-[var(--text-subtle)]">
                            <CheckCheck size={14} className="text-[var(--accent)]"/>
                            {t("chat.seen")}
                        </div>
                    )}
                </div>

                {/* Message Action Bar */}
                {(onReply || onForward || onToggleReaction || canRecall) && (
                    <div
                        className={`absolute top-1/2 z-30 flex -translate-y-1/2
      items-center gap-1.5 px-2 transition-opacity duration-150
      ${isMine ? "right-full" : "left-full"}
      ${
                            isMenuOpen || isEmojiPickerOpen
                                ? "opacity-100"
                                : "md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                        }`}
                    >
                        {/* Cảm xúc */}
                        {onToggleReaction && (
                            <div className="relative">
                                <button
                                    type="button"
                                    className={actionButton}
                                    title={t("chat.react_action")}
                                    aria-label={t("chat.react_action")}
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        setIsEmojiPickerOpen((open) => !open);
                                    }}
                                >
                                    <Smile size={19}/>
                                </button>

                                {isEmojiPickerOpen && (
                                    <div
                                        className={`absolute bottom-full z-50 mb-3
              w-max rounded-2xl shadow-lg
              ${isMine ? "right-0" : "left-0"}`}
                                    >
                                        <EmojiPicker
                                            reactionsDefaultOpen
                                            allowExpandReactions
                                            reactions={quickReactions}
                                            onReactionClick={handleReaction}
                                            onEmojiClick={handleReaction}
                                            width="min(320px, 90vw)"
                                            height={360}
                                            previewConfig={{showPreview: false}}
                                            searchPlaceHolder={t("chat.search_emoji")}
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Trả lời */}
                        {onReply && (
                            <button
                                type="button"
                                className={actionButton}
                                title={t("chat.reply_action")}
                                aria-label={t("chat.reply_action")}
                                onClick={() => {
                                    setIsMenuOpen(false);
                                    setIsEmojiPickerOpen(false);
                                    onReply(message);
                                }}
                            >
                                <Reply size={19} strokeWidth={2.5}/>
                            </button>
                        )}

                        {/* Menu ba chấm */}
                      {(onForward || canRecall || canEdit || canPin) && (
                            <div
                                className="relative"
                                onBlur={(event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) {
                                        setIsMenuOpen(false);
                                    }
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === "Escape") {
                                        setIsMenuOpen(false);
                                    }
                                }}
                            >
                                <button
                                    type="button"
                                    className={actionButton}
                                    title={t("chat.message_actions")}
                                    aria-label={t("chat.message_actions")}
                                    aria-expanded={isMenuOpen}
                                    onClick={() => {
                                        setIsEmojiPickerOpen(false);
                                        setIsMenuOpen((open) => !open);
                                    }}
                                >
                                    <MoreVertical size={20}/>
                                </button>

                                {isMenuOpen && (
                                    <div
                                        className="absolute bottom-full left-1/2 z-50
              mb-3 w-48 -translate-x-1/2
              rounded-2xl border border-[var(--border)]
              bg-[var(--card-bg)] p-2
              shadow-[0_6px_24px_rgba(0,0,0,0.18)]"
                                    >
                                        {/* Mũi tên phía dưới */}
                                        <div
                                            className="absolute -bottom-2 left-1/2
                size-4 -translate-x-1/2 rotate-45
                rounded-br-sm border-r border-b
                border-[var(--border)]
                bg-[var(--card-bg)]"
                                        />

                                        <div className="relative z-10">
                                            {/* Thu hồi */}
                                            {canRecall && (
                                                <button
                                                    type="button"
                                                    className={menuItem}
                                                    onClick={() => {
                                                        setIsMenuOpen(false);
                                                        openRecall();
                                                    }}
                                                >
                                                    {t("chat.recall_action")}
                                                </button>
                                            )}
                                            {/* Chỉnh sửa */}
                                            {canEdit && (
                                                <button
                                                    type="button"
                                                    onClick={openEdit}
                                                    className={menuItem}
                                                >
                                                    {t("chat.edit_action")}
                                                </button>
                                            )}
                                          {/* Ghim tin nhắn */}
                                          {canPin && (
                                              <button
                                                  type="button"
                                                  onClick={handlePin}
                                                  className={menuItem}
                                              >
                                                {message.isPinned
                                                    ? t("chat.unpin_action")
                                                    : t("chat.pin_action")}
                                              </button>
                                          )}

                                            {/* Chuyển tiếp */}
                                            {onForward && (
                                                <button
                                                    type="button"
                                                    className={menuItem}
                                                    onClick={() => {
                                                        setIsMenuOpen(false);
                                                        onForward(message);
                                                    }}
                                                >
                                                    {t("chat.forward_action")}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {isRecallOpen && (
                <RecallMessageModal
                    onConfirm={confirmRecall}
                    onCancel={closeRecall}
                    hasError={recallError}
                />
            )}

            {expandedImage && (
                <div
                    className="image-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t("chat.image_preview", {name: expandedImage.name})}
                    onClick={handleLightboxClick}
                >
                    <button
                        className="image-lightbox-close"
                        type="button"
                        onClick={closeImage}
                        aria-label={t("chat.close_image_preview")}
                    >
                        <X size={20}/>
                    </button>
                    <img src={expandedImage.url} alt={expandedImage.name}/>
                </div>
            )}
        </article>
    );
};
