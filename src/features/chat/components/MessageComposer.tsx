import type { ChangeEvent, FormEvent } from "react";
import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { MessageComposerProps } from "../types/chat";
import {
  uploadToCloudinary,
  validateImageFile,
} from "../services/cloudinary";

interface ImageDraft {
  id: string;
  name: string;
  previewUrl: string;
  status: "uploading" | "ready" | "error";
  url?: string;
  error?: string;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSendMessage,
}) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [selectionError, setSelectionError] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef(new Set<string>());

  useEffect(
    () => () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const handleImagesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    setSelectionError("");
    const pending: Array<{ file: File; item: ImageDraft }> = [];
    const rejected: string[] = [];

    files.forEach((file, index) => {
      const validationError = validateImageFile(file);
      if (validationError) {
        rejected.push(t(validationError));
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      pending.push({
        file,
        item: {
          id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          previewUrl,
          status: "uploading",
        },
      });
    });

    if (rejected.length) setSelectionError(rejected.join(" "));
    if (pending.length === 0) return;
    setImages((current) => [...current, ...pending.map(({ item }) => item)]);

    pending.forEach(async ({ file, item }) => {
      try {
        const uploaded = await uploadToCloudinary(file, "image");
        setImages((current) =>
          current.map((image) =>
            image.id === item.id
              ? { ...image, status: "ready", url: uploaded.url }
              : image,
          ),
        );
      } catch (error) {
        const errorKey =
          error instanceof Error && error.message.startsWith("chat.")
            ? error.message
            : "chat.upload_failed";
        setImages((current) =>
          current.map((image) =>
            image.id === item.id
              ? { ...image, status: "error", error: t(errorKey) }
              : image,
          ),
        );
      }
    });
  };

  const removeImage = (image: ImageDraft) => {
    URL.revokeObjectURL(image.previewUrl);
    previewUrls.current.delete(image.previewUrl);
    setImages((current) => current.filter((item) => item.id !== image.id));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft("");
  };

  return (
    <div className="composer-shell">
      {images.length > 0 ? (
        <div className="attachment-tray" aria-label={t("chat.image_previews")}>
          {images.map((image) => (
            <div className="image-preview-card" key={image.id}>
              <img src={image.previewUrl} alt={image.name} />
              <div className="image-preview-status">
                {image.status === "uploading" ? (
                  <span role="status">
                    <LoaderCircle size={13} className="upload-spinner" />
                    {t("chat.uploading")}
                  </span>
                ) : image.status === "error" ? (
                  <span role="alert">{image.error}</span>
                ) : (
                  <span>{t("chat.upload_ready")}</span>
                )}
              </div>
              <button
                type="button"
                className="attachment-remove"
                onClick={() => removeImage(image)}
                aria-label={t("chat.remove_attachment", { name: image.name })}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {selectionError ? (
        <p className="attachment-error" role="alert">
          {selectionError}
        </p>
      ) : null}
      <form className="message-composer" onSubmit={handleSubmit}>
        <input
          ref={imageInputRef}
          className="attachment-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleImagesSelected}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className="attach-button"
          aria-label={t("chat.choose_images")}
          title={t("chat.choose_images")}
          onClick={() => imageInputRef.current?.click()}
        >
          <ImagePlus size={18} />
        </button>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t("chat.message_placeholder")}
          aria-label={t("chat.message_label")}
        />
        <button className="send-button" type="submit" disabled={!draft.trim()}>
          <span>{t("chat.send")}</span>
          <span>↗</span>
        </button>
      </form>
    </div>
  );
};
