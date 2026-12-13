import type { ChatAttachment, MessageBubbleProps } from "../types/chat.ts";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { parseStickerMessage } from "../utils/stickerMessage.ts";
import type { MouseEvent as ReactMouseEvent } from "react";
import {canEditText} from "../utils/messageEdit.ts";
import {canPinMessage} from "../utils/messagePin.ts";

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

const getTextParts = (text: string, query: string) => {
  const search = query.trim().toLocaleLowerCase();
  if (!search) return [{ text, highlight: false }];

  const normalizedText = text.toLocaleLowerCase();
  const parts: { text: string; highlight: boolean }[] = [];
  let start = 0;
  let match = normalizedText.indexOf(search);

  while (match !== -1) {
    if (match > start) {
      parts.push({ text: text.slice(start, match), highlight: false });
    }

    const end = match + search.length;
    parts.push({ text: text.slice(match, end), highlight: true });

    start = end;
    match = normalizedText.indexOf(search, start);
  }

  if (start < text.length) {
    parts.push({ text: text.slice(start), highlight: false });
  }

  return parts;
};
export const useMessageBubble = ({
  message,
  currentUsername,
  conversationType,
  searchQuery = "",
  onReply,
  onForward,
  onToggleReaction,
  onJumpToMessage,
  replyTargetExists = false,
  onCallBack,
                                   onRecall,  onEdit, onPin,
}: MessageBubbleProps) => {
  const { t } = useTranslation();
  const [expandedImage, setExpandedImage] = useState<ChatAttachment | null>(
    null,
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [stickerFailed, setStickerFailed] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [expandedReactionEmoji, setExpandedReactionEmoji] = useState<
    string | null
  >(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState(false);

  const [isRecallOpen, setIsRecallOpen] = useState(false);

  const [recallError, setRecallError] = useState(false);

  useEffect(() => {
    setStickerFailed(false);
  }, [message.mes]);

  const isMine = message.name === currentUsername;

  const canPin = !!onPin && canPinMessage(message);

  const handlePin = () => {
    setIsMenuOpen(false);

    if (!canPin) return;

    onPin?.(message);
  };

  //quyền thu hồi
  const canRecall =
      isMine &&
      !message.isRecalled &&
      !message.mes.startsWith("[SYSTEM]") &&
      !message.mes.startsWith("__appchat_call_history__:") &&
      Boolean(message.clientId || Number(message.id) > 0) &&
      Boolean(onRecall);
  //mở popup thu hồi
  const openRecall = () => {
    if (!canRecall) return;

    setIsMenuOpen(false);
    setIsEmojiPickerOpen(false);
    setRecallError(false);
    setIsRecallOpen(true);
  };
  // đống popup thu hồi
  const closeRecall = () => {
    setIsRecallOpen(false);
    setRecallError(false);
  };
  // xác nhận thu hồi
  const confirmRecall = () => {
    if (!canRecall || !onRecall) return;

    const success = onRecall(message);

    if (!success) {
      setRecallError(true);
      return;
    }

    closeRecall();
  };
  const sticker = parseStickerMessage(message.mes);
  const stickerUrl =
    sticker.isSticker && sticker.url && isSafeStickerUrl(sticker.url)
      ? sticker.url
      : null;

  const attachments = (message.attachments ?? []).map((attachment, index) => ({
    attachment,
    key: `${attachment.url}-${index}`,
    isSafe: isSafeAttachmentUrl(attachment.url),
    hasFailed: Boolean(failedImages[attachment.url]),
    fileInfo: [attachment.format.toUpperCase(), formatFileSize(attachment.size)]
      .filter(Boolean)
      .join(" · "),
  }));

  const markImageFailed = (url: string) => {
    setFailedImages((current) => ({ ...current, [url]: true }));
  };

  const closeImage = () => setExpandedImage(null);

  const handleLightboxClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeImage();
    }
  };

  const canEdit =
      isMine &&
      !!onEdit &&
      canEditText(message);

  const openEdit = () => {
    setIsMenuOpen(false);
    setIsEmojiPickerOpen(false);
    setEditText(message.mes);
    setEditError(false);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditText("");
    setEditError(false);
  };

  const confirmEdit = () => {
    if (!canEdit || !onEdit) return;

    const text = editText.trim();

    if (!text) return;

    if (text === message.mes) {
      cancelEdit();
      return;
    }

    const success = onEdit(message, text);

    if (!success) {
      setEditError(true);
      return;
    }

    cancelEdit();
  };
  return {
    t,
    message,
    isMine,
    conversationType,
    showSender: conversationType === 1 && !isMine,
    time: formatTime(message.createAt),
    textParts: getTextParts(message.mes, searchQuery),
    isSticker: sticker.isSticker,
    stickerUrl,
    stickerFailed,
    markStickerFailed: () => setStickerFailed(true),
    attachments,
    hasInvalidAttachments: attachments.some((item) => !item.isSafe),
    expandedImage,
    openImage: setExpandedImage,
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
  };
};

export type MessageBubbleViewProps = ReturnType<typeof useMessageBubble>;
