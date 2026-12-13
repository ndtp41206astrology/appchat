import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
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
  roomMembers?: MessageComposerProps ["roomMembers"],
  currentUsername?: string,
) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [isStickerOpen, setIsStickerOpen] = useState(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionStartIndex, setMentionStartIndex] = useState<number>(-1);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);
  const {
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
    removeDocument,
    clearAttachments,
    removeVideo,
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

  const mentionCandidates = mentionQuery !==null && roomMembers && roomMembers.length > 0 ? roomMembers.filter((m)=>{
    if(currentUsername&& m.name.toLowerCase() === currentUsername.toLowerCase()) {
      return false;
    }
    return m.name.toLowerCase().includes(mentionQuery.toLowerCase());
  }) :[];
  const updateMentionState = (value:string, cursorPos:number) =>{
    if(!roomMembers|| roomMembers.length === 0) {
      setMentionQuery(null);
      setMentionStartIndex (-1);
      return;
    }
    const beforeCursor = value.slice(0,cursorPos);
    const match = beforeCursor.match(/(?:^|\s)@([^\s@]*)$/);
    if(match) {
      setMentionQuery(match[1]);
      setMentionStartIndex(beforeCursor.lastIndexOf("@"));
      setSelectedMentionIndex(0);
    } else {
      setMentionQuery(null);
      setMentionStartIndex(-1);
    }
  }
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
    const val = event.currentTarget.value;
    const cursor = event.currentTarget.selectionStart ?? val.length;
    setDraft(val);
    setSendError("");
    updateMentionState(val,cursor);
  };
  const handleSelectMention = (memberName :string) => {
    if(mentionStartIndex < 0) return;
      const cursor = textareaRef.current?.selectionStart ?? draft.length;
      const before = draft.slice(0, mentionStartIndex);
      const after = draft.slice(cursor);
      const inserted = `@${memberName}`;
      const nextDraft =`${before}${inserted}${after}`;

      setDraft(nextDraft);
      setMentionQuery(null);
      setMentionStartIndex(-1);

      requestAnimationFrame(()=>{
        const el=textareaRef.current;
        if(el) {
          el.focus();
          const nextPos = before.length + inserted.length;
          el.setSelectionRange(nextPos,nextPos);
        }
      });
  };
  const handleComposerKeyDown = (event: KeyboardEvent<HTMLInputElement>)=>{
    if(mentionCandidates.length===0) return;
    if(event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedMentionIndex ((prev)=>(prev+1)% mentionCandidates.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedMentionIndex((prev)=> (prev-1 + mentionCandidates.length)%mentionCandidates.length,);
    } else if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      const chosen = mentionCandidates[selectedMentionIndex];
      if(chosen) handleSelectMention (chosen.name);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setMentionQuery(null);
    }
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
    setMentionQuery(null);
    setMentionStartIndex(-1);
    voice.clearVoice();
  };

  return {
    t,
    draft,
    sendError,
    selectionError,
    images,
    videos,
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
    handleMediaSelected,
    handleDocumentsSelected,
    removeImage,
    removeDocument,
    textareaRef,
    mentionCandidates,
    selectedMentionIndex,
    handleSelectMention,
    handleComposerKeyDown,
    removeVideo
  };
};
