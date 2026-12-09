import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { MessageComposerProps } from "../types/chat";
import { useMessageAttachments } from "./useMessageAttachments";
import { encodeStickerMessage } from "../../chat/utils/stickerMessage";
import type { StickerItem } from "../../../services/stickers";

export const useMessageComposer = (
  onSendMessage: MessageComposerProps["onSendMessage"],
  replyTarget: MessageComposerProps["replyTarget"],
  onCancelReply: MessageComposerProps["onCancelReply"],
) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [isStickerOpen, setIsStickerOpen] = useState(false);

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
    setIsStickerOpen(false);
    imageInputRef.current?.click();
  };

  const openDocumentPicker = () => {
        setIsStickerOpen(false);
    documentInputRef.current?.click();
  };
  
  const toggleStickerPicker = () => {
    setIsStickerOpen((prev)=>!prev);
  };

  const closeStickerPicker = () => {
    setIsStickerOpen(false);
  };

  const handleSelectSticker = (sticker: StickerItem) => {
    const encoded = encodeStickerMessage(sticker.url);
    const sent = onSendMessage(encoded, []);

    if (sent === false) {
      setSendError(t("chat.message_send_failed"));
      return;
    }

    setSendError("");
    setIsStickerOpen(false);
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
    isStickerOpen,
    imageInputRef,
    documentInputRef,
    cannotSend,
    openImagePicker,
    openDocumentPicker,
    toggleStickerPicker,
    closeStickerPicker,
    handleSelectSticker,
    handleDraftChange,
    handleSubmit,
    handleImagesSelected,
    handleDocumentsSelected,
    removeImage,
    removeDocument,
  };
};
