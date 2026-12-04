import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { MessageComposerProps } from "../types/chat";
import { useMessageAttachments } from "./useMessageAttachments";

export const useMessageComposer = (
  onSendMessage: MessageComposerProps["onSendMessage"],
  replyTarget: MessageComposerProps["replyTarget"],
  onCancelReply: MessageComposerProps["onCancelReply"],
) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");

  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  const {
    images,
    documents,
    selectionError,
    attachments,
    hasPendingUploads,
    hasUploadErrors,
    handleImagesSelected,
    handleDocumentsSelected,
    removeImage,
    removeDocument,
    clearAttachments,
  } = useMessageAttachments();

  const message = draft.trim();
  const cannotSend =
    hasPendingUploads ||
    hasUploadErrors ||
    (!message && attachments.length === 0);

  const openImagePicker = () => {
    imageInputRef.current?.click();
  };

  const openDocumentPicker = () => {
    documentInputRef.current?.click();
  };

  const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.currentTarget.value);
    setSendError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cannotSend) return;

    const sent = onSendMessage(message, attachments, replyTarget);

    if (sent === false) {
      setSendError(t("chat.message_send_failed"));
      return;
    }

    setDraft("");
    setSendError("");
    clearAttachments();
  };

  return {
    t,
    draft,
    sendError,
    selectionError,
    images,
    documents,
    replyTarget,
    onCancelReply,
    imageInputRef,
    documentInputRef,
    cannotSend,
    openImagePicker,
    openDocumentPicker,
    handleDraftChange,
    handleSubmit,
    handleImagesSelected,
    handleDocumentsSelected,
    removeImage,
    removeDocument,
  };
};
