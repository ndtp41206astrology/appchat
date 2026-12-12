import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import type { MessageComposerProps } from "../types/chat";
import { useMessageAttachments } from "./useMessageAttachments";
import { encodeStickerMessage } from "../utils/stickerMessage";
import type { StickerItem } from "../../../services/stickers";
import type { EmojiClickData } from "emoji-picker-react";
import { useVoiceMessage } from "./useVoiceMessage.ts";

export const useMessageComposer = (
  onSendMessage: MessageComposerProps["onSendMessage"],
  replyTarget: MessageComposerProps["replyTarget"],
  onCancelReply: MessageComposerProps["onCancelReply"],
) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [isStickerOpen, setIsStickerOpen] = useState(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);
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
  const voice = useVoiceMessage();
  const messageAttachments = voice.attachment
    ? [...attachments, voice.attachment]
    : attachments;

  const message = draft.trim();
  const cannotSend =
    hasPendingUploads ||
    voice.recording ||
    voice.uploading ||
    Boolean(voice.error) ||
    hasUploadErrors ||
    (!message && messageAttachments.length === 0);

  const openImagePicker = () => {
    setIsStickerOpen(false);
    imageInputRef.current?.click();
  };

  const openDocumentPicker = () => {
    setIsStickerOpen(false);
    documentInputRef.current?.click();
  };

  const toggleStickerPicker = () => {
    setIsEmojiOpen(false);
    setIsStickerOpen((prev) => !prev);
  };
  const closeStickerPicker = () => setIsStickerOpen(false);

  const handleSelectSticker = (sticker: StickerItem) => {
    const sent = onSendMessage(
      encodeStickerMessage(sticker.url),
      [],
      replyTarget,
    );
    if (sent === false) {
      setSendError(t("chat.message_send_failed"));
      return;
    }
    setSendError("");
    closeStickerPicker();
  };

  const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.currentTarget.value);
    setSendError("");
  };


  useEffect(() => {
    if (!isEmojiOpen) return;

    const handleClickOutside = (event: PointerEvent) => {
      const target = event.target;

      if (target instanceof Element && target.closest("[data-emoji-picker]")) {
        return;
      }

      setIsEmojiOpen(false);
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, [isEmojiOpen]);

  useEffect(() => {
    if (replyTarget) {
      textareaRef.current?.focus();
    }
  }, [replyTarget]);

  const toggleEmojiPicker = () => {
    setIsStickerOpen(false);
    setIsEmojiOpen((prev) => !prev);
  };

  const handleSelectEmoji = ({ emoji }: EmojiClickData) => {
    setDraft((prev) => prev + emoji);
    setSendError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cannotSend) return;
    if (onSendMessage(message, messageAttachments, replyTarget) === false) {
      setSendError(t("chat.message_send_failed"));
      return;
    }
    setDraft("");
    setSendError("");
    clearAttachments();
    voice.clearVoice();
  };

  return {
    t,
    draft,
    sendError,
    selectionError,
    images,
    documents,
    voice,
    replyTarget,
    onCancelReply,
    isStickerOpen,
    isEmojiOpen,
    imageInputRef,
    documentInputRef,
    cannotSend,
    openImagePicker,
    openDocumentPicker,
    toggleStickerPicker,
    closeStickerPicker,
    handleSelectSticker,
    toggleEmojiPicker,
    handleSelectEmoji,
    handleDraftChange,
    handleSubmit,
    handleImagesSelected,
    handleDocumentsSelected,
    removeImage,
    removeDocument,
    textareaRef,
  };
};
