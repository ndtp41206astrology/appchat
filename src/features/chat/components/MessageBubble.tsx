import { Download, FileText, X } from "lucide-react";
import type { MessageBubbleViewProps } from "../hooks/useMessageBubble";

export const MessageBubble = ({
                                t,
                                message,
                                isMine,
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
                              }: MessageBubbleViewProps) => {
  return (
      <article className={`message-row ${isMine ? "message-row-mine" : ""}`}>
        <div className={`message-content ${isMine ? "message-content-mine" : ""}`}>
          {showSender && <span className="message-sender">{message.name}</span>}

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
                {textParts.map((part, index) =>
                    part.highlight ? (
                        <mark className="message-highlight" key={index}>
                          {part.text}
                        </mark>
                    ) : (
                        part.text
                    ),
                )}
              </p>
          ) : null}

          {attachments.length > 0 && (
              <div className="message-attachments">
                {attachments.map(({ attachment, key, isSafe, hasFailed, fileInfo }) => {
                  if (!isSafe || (attachment.kind === "image" && hasFailed)) {
                    return (
                        <span className="attachment-unavailable" role="status" key={key}>
                    {t("chat.attachment_unavailable", { name: attachment.name })}
                  </span>
                    );
                  }

                  if (attachment.kind === "image") {
                    return (
                        <button
                            key={key}
                            type="button"
                            className="message-image-button"
                            aria-label={t("chat.view_image", { name: attachment.name })}
                            onClick={() => openImage(attachment)}
                        >
                          <img
                              src={attachment.url}
                              alt={attachment.name}
                              onError={() => markImageFailed(attachment.url)}
                          />
                        </button>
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