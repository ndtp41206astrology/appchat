import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChatAttachment } from "../types/chat.ts";
import { uploadToCloudinary } from "../../../services/cloudinary.ts";

const MAX_VOICE_DURATION = 180;
const MAX_VOICE_SIZE = 25 * 1024 * 1024;
const RECORDING_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];

const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

export const useVoiceMessage = () => {
  const { t } = useTranslation();
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const uploadRun = useRef(0);
  const previewRef = useRef<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value + 1 >= MAX_VOICE_DURATION) {
          window.setTimeout(() => {
            if (recorderRef.current?.state === "recording") recorderRef.current.stop();
          }, 0);
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => () => {
    uploadRun.current += 1;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  const startRecording = useCallback(async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(t("chat.voice_unsupported"));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = RECORDING_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const currentRun = ++uploadRun.current;
      const chunks: BlobPart[] = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => {
        uploadRun.current += 1;
        stopStream();
        setRecording(false);
        setError(t("chat.voice_record_failed"));
      };
      recorder.onstop = async () => {
        setRecording(false);
        stopStream();
        if (currentRun !== uploadRun.current) return;

        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type });
        if (!blob.size) return;
        if (blob.size > MAX_VOICE_SIZE) {
          setError(t("chat.voice_too_large"));
          return;
        }

        const localUrl = URL.createObjectURL(blob);
        if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        previewRef.current = localUrl;
        setPreviewUrl(localUrl);
        setUploading(true);
        const extension = type.includes("ogg") ? "ogg" : type.includes("mp4") ? "m4a" : "webm";
        const file = new File([blob], `voice-message-${Date.now()}.${extension}`, { type });
        try {
          const uploaded = await uploadToCloudinary(file, "video");
          if (currentRun === uploadRun.current) setAttachment(uploaded);
        } catch (reason) {
          if (currentRun !== uploadRun.current) return;
          const key = reason instanceof Error && reason.message.startsWith("chat.")
            ? reason.message
            : "chat.upload_failed";
          setError(t(key));
        } finally {
          if (currentRun === uploadRun.current) setUploading(false);
        }
      };
      setSeconds(0);
      setRecording(true);
      recorder.start(250);
    } catch {
      stopStream();
      setError(t("chat.voice_permission_denied"));
    }
  }, [stopStream, t]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  const clearVoice = useCallback(() => {
    uploadRun.current += 1;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    stopStream();
    setRecording(false);
    setUploading(false);
    setSeconds(0);
    setAttachment(null);
    setError("");
    setPreviewUrl("");
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
  }, [stopStream]);

  return {
    recording,
    uploading,
    duration: formatDuration(seconds),
    attachment,
    previewUrl,
    error,
    startRecording,
    stopRecording,
    clearVoice,
  };
};
