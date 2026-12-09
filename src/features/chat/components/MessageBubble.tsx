import { useEffect, useState, type ReactNode } from "react";
import { Download, FileText, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ChatAttachment, ChatMessage } from "../types/chat";
import { parseStickerMessage } from "../utils/stickerMessage";

interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
  searchQuery?: string;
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

const SYSTEM_PREFIX = "[SYSTEM]"; // tin nhắn của hệ thống welcome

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
}: MessageBubbleProps) => {
  if(message.mes?.startsWith(SYSTEM_PREFIX)){
    const systemText = message.mes.slice(SYSTEM_PREFIX.length).trim();
    return (
      <div className="my-2 text-center text-xs text-slate-400 dark:text-slate-500 select-none">{systemText}</div> );}
    
  const { t } = useTranslation();
  const [expandedImage, setExpandedImage] = useState<ChatAttachment | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [stickerFailed, setStickerFailed] = useState(false);

  const isMine = message.name === currentUsername;
  const attachments = message.attachments ?? [];
  const hasInvalidAttachments = attachments.some(
    (attachment) => !isSafeAttachmentUrl(attachment.url),
  );

  const parsedSticker = parseStickerMessage(message.mes);
  const isValidSticker =
    parsedSticker.isSticker &&
    Boolean(parsedSticker.url) &&
    isSafeStickerUrl(parsedSticker.url!);

  useEffect(() => {
    setStickerFailed(false);
  }, [message.mes]);

  return (
    <article className={`message-row ${isMine ? "message-row-mine" : ""}`}>
      <div
        className={`message-content w-fit ${isMine ? "message-content-mine" : ""}`}
      >
        {conversationType === 1 && !isMine ? (
          <span className="message-sender">{message.name}</span>
        ) : null}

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
                    className="message-image-button w-fit max-w-full !p-0 overflow-hidden bg-transparent"
                    type="button"
                    key={key}
                    onClick={() => setExpandedImage(attachment)}
                    aria-label={t("chat.view_image", { name: attachment.name })}
                  >
                    <img
                      src={attachment.url}
                      alt={attachment.name}
                      className="block w-auto max-w-[min(100%,320px)] max-h-[260px] h-auto object-contain"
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

        {hasInvalidAttachments ? (
          <span className="attachment-warning" role="status">
            {t("chat.attachment_url_invalid")}
          </span>
        ) : null}

        <time className="message-time" dateTime={message.createAt}>
          {formatTime(message.createAt)}
        </time>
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