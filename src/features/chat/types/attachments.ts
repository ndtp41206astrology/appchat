export type CloudinaryResourceType = "image" | "raw" | "video";

export interface CloudinaryAttachment {
  kind: "image" | "document" | "audio" |"video";
  url: string;
  publicId: string;
  name: string;
  format: string;
  mimeType: string;
  size: number;
  resourceType: CloudinaryResourceType;
}

type UploadStatus = "uploading" | "ready" | "error";

export interface ImageDraft {
  id: string;
  name: string;
  previewUrl: string;
  status: UploadStatus;
  url?: string;
  attachment?: CloudinaryAttachment;
  error?: string;
}

export interface DocumentDraft {
  id: string;
  name: string;
  extension: string;
  size: number;
  status: UploadStatus;
  url?: string;
  attachment?: CloudinaryAttachment;
  error?: string;
}
export interface VideoDraft {
  id: string;
  name: string;
  extension: string;
  size: number;
  previewUrl: string;
  status: UploadStatus;
  url?: string;
  attachment?: CloudinaryAttachment;
  error?: string;
}