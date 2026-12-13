import type {
  CloudinaryAttachment,
  CloudinaryResourceType,
} from "../features/chat/types/attachments.ts";

interface CloudinaryUploadResponse {
  secure_url?: string;
  public_id?: string;
  format?: string;
  bytes?: number;
  original_filename?: string;
  resource_type?: string;
  error?: { message?: string };
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_DOCUMENT_SIZE = 20 * 1024 * 1024;
const DOCUMENT_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain",
};
const MAX_VIDEO_SIZE = 50*1024*1024;
const VIDEO_TYPES = new Set ([
  "video/mp4", 
  "video/webm",
  "video/quicktime",
  "video/ogg",
])
export const validateImageFile = (file: File): string | null => {
  if (!IMAGE_TYPES.has(file.type)) {
    return "chat.image_invalid_type";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "chat.image_too_large";
  }
  return null;
};

export const validateDocumentFile = (file: File): string | null => {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  const expectedMimeType = DOCUMENT_MIME_TYPES[extension];
  if (!expectedMimeType) {
    return "chat.document_invalid_type";
  }
  if (
    file.type &&
    file.type !== expectedMimeType &&
    file.type !== "application/octet-stream"
  ) {
    return "chat.document_invalid_type";
  }
  if (file.size > MAX_DOCUMENT_SIZE) {
    return "chat.document_too_large";
  }
  return null;
};
export const validateVideoFile = (file:File): string | null => {
  if(!VIDEO_TYPES.has(file.type)) {
    return "chat.video_invalid_type";
  }
  if (file.size >MAX_VIDEO_SIZE) {
    return "chat.video_too_large";
  }
  return null;
}
export const uploadToCloudinary = async (
  file: File,
  resourceType: CloudinaryResourceType,
): Promise<CloudinaryAttachment> => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const isVideoFile = file.type.startsWith("video/")
  const uploadPreset =
    (resourceType === "raw"
      ? import.meta.env.VITE_CLOUDINARY_RAW_UPLOAD_PRESET?.trim()
      : resourceType === "video"
        ? isVideoFile
        ? import.meta.env.VITE_CLOUDINARY_VIDEO_UPLOAD_PRESET?.trim()
        : import.meta.env.VITE_CLOUDINARY_VOICE_UPLOAD_PRESET?.trim()
        : undefined) || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();
  if (!cloudName || !uploadPreset) {
    throw new Error("chat.cloudinary_not_configured");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
    { method: "POST", body: formData },
  );
  const result = (await response.json()) as CloudinaryUploadResponse;

  if (!response.ok || !result.secure_url || !result.public_id) {
    throw new Error(result.error?.message || "chat.upload_failed");
  }

  const url = new URL(result.secure_url);
  if (url.protocol !== "https:") {
    throw new Error("chat.upload_invalid_url");
  }
  
  return {
    kind: resourceType === "image" ? "image" : resourceType === "video" ? isVideoFile ? "video" : "audio" : "document",
    url: url.toString(),
    publicId: result.public_id,
    name: result.original_filename || file.name,
    format: result.format || file.name.split(".").pop()?.toLowerCase() || "",
    mimeType: file.type,
    size: result.bytes ?? file.size,
    resourceType,
  };
};
