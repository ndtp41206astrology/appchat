import { FileText, LoaderCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { DocumentDraft, ImageDraft } from "../types/attachments.ts";

interface AttachmentPreviewProps {
  images: ImageDraft[];
  documents: DocumentDraft[];
  removeImage: (image: ImageDraft) => void;
  removeDocument: (document: DocumentDraft) => void;
}

const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const AttachmentPreview = ({
  images,
  documents,
  removeImage,
  removeDocument,
}: AttachmentPreviewProps) => {
  const { t } = useTranslation();

  return (
    <>
      {images.length > 0 && (
        <div
          className="attachment-tray"
          aria-label={t("chat.attachment_previews")}
        >
          {images.map((image) => (
            <div className="image-preview-card" key={image.id}>
              <img src={image.previewUrl} alt={image.name} />

              <div className="image-preview-status">
                {image.status === "uploading" && (
                  <span role="status">
                    <LoaderCircle size={13} className="upload-spinner" />
                    {t("chat.uploading")}
                  </span>
                )}

                {image.status === "ready" && (
                  <span>{t("chat.upload_ready")}</span>
                )}

                {image.status === "error" && (
                  <span role="alert">{image.error}</span>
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
      )}

      {documents.length > 0 && (
        <div
          className="attachment-tray document-tray"
          aria-label={t("chat.attachment_previews")}
        >
          {documents.map((document) => (
            <div className="document-preview-card" key={document.id}>
              <div className="document-icon">
                <FileText size={20} aria-hidden="true" />
                <span>{document.extension}</span>
              </div>

              <div className="document-preview-info">
                <strong title={document.name}>{document.name}</strong>
                <small>
                  {formatFileSize(document.size)} ·{" "}
                  {document.status === "uploading" && t("chat.uploading")}
                  {document.status === "ready" && t("chat.upload_ready")}
                  {document.status === "error" && document.error}
                </small>
              </div>

              <button
                type="button"
                className="attachment-remove"
                onClick={() => removeDocument(document)}
                aria-label={t("chat.remove_attachment", {
                  name: document.name,
                })}
              >
                <X size={14} />
              </button>

              {document.status === "uploading" && (
                <LoaderCircle
                  className="document-spinner upload-spinner"
                  size={14}
                  role="status"
                  aria-label={t("chat.uploading")}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
