import type { ChangeEvent, FormEvent } from "react";
import React, { useEffect, useRef, useState } from "react";
import { FileText, ImagePlus, LoaderCircle, Paperclip, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ChatAttachment, MessageComposerProps } from "../types/chat";
import {
  uploadToCloudinary,
  validateImageFile,
  validateDocumentFile,
  type CloudinaryAttachment,
} from "../services/cloudinary";

interface ImageDraft {
  id: string;
  name: string;
  previewUrl: string;
  status: "uploading" | "ready" | "error";
  url?: string;
  attachment?: CloudinaryAttachment;
  error?: string;
}

interface DocumentDraft {
  id: string;
  name: string;
  extension: string;
  size: number;
  status: "uploading" | "ready" | "error";
  url?: string;
  attachment?: CloudinaryAttachment;
  error?: string;
}

const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSendMessage,
}) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [documents, setDocuments] = useState<DocumentDraft[]>([]);
  const [selectionError, setSelectionError] = useState("");
  const [sendError, setSendError] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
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
              ? { ...image, status: "ready", url: uploaded.url, attachment: uploaded }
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

  const handleDocumentsSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    setSelectionError("");
    const pending: Array<{ file: File; item: DocumentDraft }> = [];
    const rejected: string[] = [];

    files.forEach((file, index) => {
      const validationError = validateDocumentFile(file);
      if (validationError) {
        rejected.push(t(validationError));
        return;
      }
      const extension = file.name.split(".").pop()?.toUpperCase() || "FILE";
      pending.push({
        file,
        item: {
          id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          extension,
          size: file.size,
          status: "uploading",
        },
      });
    });

    if (rejected.length) setSelectionError(rejected.join(" "));
    if (pending.length === 0) return;
    setDocuments((current) => [...current, ...pending.map(({ item }) => item)]);

    pending.forEach(async ({ file, item }) => {
      try {
        const uploaded = await uploadToCloudinary(file, "raw");
        setDocuments((current) =>
          current.map((document) =>
            document.id === item.id
              ? { ...document, status: "ready", url: uploaded.url, attachment: uploaded }
              : document,
          ),
        );
      } catch (error) {
        const errorKey =
          error instanceof Error && error.message.startsWith("chat.")
            ? error.message
            : "chat.upload_failed";
        setDocuments((current) =>
          current.map((document) =>
            document.id === item.id
              ? { ...document, status: "error", error: t(errorKey) }
              : document,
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

  const removeDocument = (document: DocumentDraft) => {
    setDocuments((current) =>
      current.filter((item) => item.id !== document.id),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedAttachments: ChatAttachment[] = [
      ...images.flatMap((image) => (image.attachment ? [image.attachment] : [])),
      ...documents.flatMap((document) =>
        document.attachment ? [document.attachment] : [],
      ),
    ];
    if (!draft.trim() && selectedAttachments.length === 0) return;
    if (
      images.some((image) => image.status !== "ready") ||
      documents.some((document) => document.status !== "ready")
    ) {
      return;
    }
    const sent = onSendMessage(draft.trim(), selectedAttachments);
    if (sent === false) {
      setSendError(t("chat.message_send_failed"));
      return;
    }
    setDraft("");
    setSendError("");
    images.forEach((image) => {
      URL.revokeObjectURL(image.previewUrl);
      previewUrls.current.delete(image.previewUrl);
    });
    setImages([]);
    setDocuments([]);
  };

  const hasPendingUploads =
    images.some((image) => image.status === "uploading") ||
    documents.some((document) => document.status === "uploading");
  const hasUploadErrors =
    images.some((image) => image.status === "error") ||
    documents.some((document) => document.status === "error");
  const readyAttachmentCount =
    images.filter((image) => image.status === "ready").length +
    documents.filter((document) => document.status === "ready").length;

  return (
    <div className="composer-shell">
      {images.length > 0 ? (
        <div className="attachment-tray" aria-label={t("chat.attachment_previews")}>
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
      {documents.length > 0 ? (
        <div className="attachment-tray document-tray" aria-label={t("chat.attachment_previews")}>
          {documents.map((document) => (
            <div className="document-preview-card" key={document.id}>
              <div className="document-icon"><FileText size={20} aria-hidden="true" /><span>{document.extension}</span></div>
              <div className="document-preview-info">
                <strong title={document.name}>{document.name}</strong>
                <small>{formatFileSize(document.size)} · {document.status === "uploading" ? t("chat.uploading") : document.status === "ready" ? t("chat.upload_ready") : document.error}</small>
              </div>
              <button
                type="button"
                className="attachment-remove"
                onClick={() => removeDocument(document)}
                aria-label={t("chat.remove_attachment", { name: document.name })}
              ><X size={14} /></button>
              {document.status === "uploading" ? <LoaderCircle className="document-spinner upload-spinner" size={14} role="status" aria-label={t("chat.uploading")} /> : null}
            </div>
          ))}
        </div>
      ) : null}
      {selectionError ? (
        <p className="attachment-error" role="alert">
          {selectionError}
        </p>
      ) : null}
      {sendError ? <p className="attachment-error" role="alert">{sendError}</p> : null}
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
        <input
          ref={documentInputRef}
          className="attachment-file-input"
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain"
          multiple
          onChange={handleDocumentsSelected}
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
        <button
          type="button"
          className="attach-button"
          aria-label={t("chat.choose_documents")}
          title={t("chat.choose_documents")}
          onClick={() => documentInputRef.current?.click()}
        >
          <Paperclip size={17} />
        </button>
        <input
          value={draft}
          onChange={(event) => { setDraft(event.target.value); setSendError(""); }}
          placeholder={t("chat.message_placeholder")}
          aria-label={t("chat.message_label")}
        />
        <button className="send-button" type="submit" disabled={hasPendingUploads || hasUploadErrors || (!draft.trim() && readyAttachmentCount === 0)}>
          <span>{t("chat.send")}</span>
          <span>↗</span>
        </button>
      </form>
    </div>
  );
};
