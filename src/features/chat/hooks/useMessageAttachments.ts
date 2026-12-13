import { useTranslation } from "react-i18next";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import type {
  DocumentDraft,
  ImageDraft,
  VideoDraft,
} from "../types/attachments.ts";
import {
  uploadToCloudinary,
  validateDocumentFile,
  validateImageFile,
  validateVideoFile,
} from "../../../services/cloudinary.ts";
import type { ChatAttachment } from "../types/chat.ts";

export const useMessageAttachments = () => {
  const { t } = useTranslation();
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [videos, setVideos] = useState<VideoDraft[]>([]);
  const [documents, setDocuments] = useState<DocumentDraft[]>([]);
  const [selectionError, setSelectionError] = useState("");
  const previewUrls = useRef(new Set<string>());

  useEffect(
    () => () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const handleMediaSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    setSelectionError("");
    const pendingImages: Array<{ file: File; item: ImageDraft }> = [];
    const pendingVideos: Array<{ file: File; item: VideoDraft }> = [];
    const rejected: string[] = [];

    files.forEach((file, index) => {
      const isVideo = file.type.startsWith("video/");
      const validationError = isVideo
        ? validateVideoFile(file)
        : validateImageFile(file);

      if (validationError) {
        rejected.push(t(validationError));
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      const id = `${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`;

      if (isVideo) {
        const extension = file.name.split(".").pop()?.toUpperCase() || "VIDEO";
        pendingVideos.push({
          file,
          item: {
            id,
            name: file.name,
            extension,
            size: file.size,
            previewUrl,
            status: "uploading",
          },
        });
      } else {
        pendingImages.push({
          file,
          item: {
            id,
            name: file.name,
            previewUrl,
            status: "uploading",
          },
        });
      }
    });

    if (rejected.length) setSelectionError(rejected.join(" "));

    if (pendingImages.length > 0) {
      setImages((current) => [
        ...current,
        ...pendingImages.map(({ item }) => item),
      ]);
    }
    if (pendingVideos.length > 0) {
      setVideos((current) => [
        ...current,
        ...pendingVideos.map(({ item }) => item),
      ]);
    }

    pendingImages.forEach(async ({ file, item }) => {
      try {
        const uploaded = await uploadToCloudinary(file, "image");
        setImages((current) =>
          current.map((image) =>
            image.id === item.id
              ? {
                  ...image,
                  status: "ready",
                  url: uploaded.url,
                  attachment: uploaded,
                }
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

    pendingVideos.forEach(async ({ file, item }) => {
      try {
        const uploaded = await uploadToCloudinary(file, "video");
        setVideos((current) =>
          current.map((video) =>
            video.id === item.id
              ? {
                  ...video,
                  status: "ready",
                  url: uploaded.url,
                  attachment: uploaded,
                }
              : video,
          ),
        );
      } catch (error) {
        const errorKey =
          error instanceof Error && error.message.startsWith("chat.")
            ? error.message
            : "chat.upload_failed";
        setVideos((current) =>
          current.map((video) =>
            video.id === item.id
              ? { ...video, status: "error", error: t(errorKey) }
              : video,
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
              ? {
                  ...document,
                  status: "ready",
                  url: uploaded.url,
                  attachment: uploaded,
                }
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

  const removeVideo = (video: VideoDraft) => {
    URL.revokeObjectURL(video.previewUrl);
    previewUrls.current.delete(video.previewUrl);
    setVideos((current) => current.filter((item) => item.id !== video.id));
  };

  const removeDocument = (document: DocumentDraft) => {
    setDocuments((current) =>
      current.filter((item) => item.id !== document.id),
    );
  };

  const clearAttachments = () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
    setImages([]);
    setVideos([]);
    setDocuments([]);
    setSelectionError("");
  };

  const attachments: ChatAttachment[] = [];

  for (const item of [...images, ...videos, ...documents]) {
    if (item.status === "ready" && item.attachment) {
      attachments.push(item.attachment);
    }
  }

  const hasPendingUploads =
    images.some((image) => image.status === "uploading") ||
    videos.some((video) => video.status === "uploading") ||
    documents.some((document) => document.status === "uploading");

  const hasUploadErrors =
    images.some((image) => image.status === "error") ||
    videos.some((video) => video.status === "error") ||
    documents.some((document) => document.status === "error");

  return {
    images,
    videos,
    documents,
    selectionError,
    attachments,
    hasPendingUploads,
    hasUploadErrors,
    handleMediaSelected,
    handleDocumentsSelected,
    removeImage,
    removeVideo,
    removeDocument,
    clearAttachments,
  };
};