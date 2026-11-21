export type CloudinaryResourceType = "image" | "raw";

export interface CloudinaryAttachment {
  kind: "image" | "document";
  url: string;
  publicId: string;
  name: string;
  format: string;
  mimeType: string;
  size: number;
  resourceType: CloudinaryResourceType;
}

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
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export const validateImageFile = (file: File): string | null => {
  if (!IMAGE_TYPES.has(file.type)) {
    return "chat.image_invalid_type";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "chat.image_too_large";
  }
  return null;
};

export const uploadToCloudinary = async (
  file: File,
  resourceType: CloudinaryResourceType,
): Promise<CloudinaryAttachment> => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();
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
    kind: resourceType === "image" ? "image" : "document",
    url: url.toString(),
    publicId: result.public_id,
    name: result.original_filename || file.name,
    format: result.format || file.name.split(".").pop()?.toLowerCase() || "",
    mimeType: file.type,
    size: result.bytes ?? file.size,
    resourceType,
  };
};
