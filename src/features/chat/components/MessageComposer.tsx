import { useMessageComposer } from "../hooks/useMessageComposer.ts";
import type { MessageComposerProps } from "../types/chat.ts";
import { AttachmentPreview } from "./AttachmentPreview.tsx";
import { StickerPicker } from "./StickerPicker.tsx";
import {ImagePlus, Paperclip, Smile, Sticker} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import {useState} from "react";

export const MessageComposer = ({ onSendMessage }: MessageComposerProps) => {
  const {
    t,
    draft,
    sendError,
    selectionError,
    images,
    documents,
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
    removeDocument,handleSelectEmoji,isEmojiOpen,toggleEmojiPicker
  } = useMessageComposer(onSendMessage);

  return (
    <div className="composer-shell relative">
      <AttachmentPreview
        images={images}
        documents={documents}
        removeImage={removeImage}
        removeDocument={removeDocument}
      />

      <StickerPicker
        isOpen={isStickerOpen}
        onClose={closeStickerPicker}
        onSelectSticker={handleSelectSticker}
      />

      {selectionError ? (
        <p className="attachment-error" role="alert">
          {selectionError}
        </p>
      ) : null}
      {sendError ? (
        <p className="attachment-error" role="alert">
          {sendError}
        </p>
      ) : null}
      {isEmojiOpen && (
          <div data-emoji-picker className="absolute bottom-full right-14 z-40 mb-2 w-[300px]">
            <EmojiPicker
                width="100%"
                height={380}
                onEmojiClick={handleSelectEmoji}
                previewConfig={{ showPreview: false }}
            />
          </div>
      )}
      <form className="message-composer" onSubmit={handleSubmit}>
        <input
          ref={imageInputRef}
          className="attachment-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleImagesSelected}
          tabIndex={-1}
          aria-hidden="true"
        />
        <input
          ref={documentInputRef}
          className="attachment-file-input"
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain"
          multiple
          onChange={handleDocumentsSelected}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className="attach-button"
          aria-label={t("chat.choose_images")}
          title={t("chat.choose_images")}
          onClick={openImagePicker}
        >
          <ImagePlus size={18} />
        </button>
        <button
          type="button"
          className="attach-button"
          aria-label={t("chat.choose_documents")}
          title={t("chat.choose_documents")}
          onClick={openDocumentPicker}
        >
          <Paperclip size={17} />
        </button>
        <button
          type="button"
          data-sticker-toggle="true"
          className="attach-button"
          aria-label="Chọn sticker"
          title="Chọn sticker"
          onClick={toggleStickerPicker}
        >
          <Sticker size={18} />
        </button>
        <div className="relative min-w-0 flex-1">
          <input
              className="w-full pr-11!"
              value={draft}
              onChange={handleDraftChange}
              placeholder={t("chat.message_placeholder")}
              aria-label={t("chat.message_label")}
          />

          <button
              type="button"
              data-emoji-picker
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[var(--text)]"
              aria-label="Chọn emoji"
              aria-expanded={isEmojiOpen}
              onClick={toggleEmojiPicker}
          >
            <Smile size={18} />
          </button>
        </div>
        <button className="send-button" type="submit" disabled={cannotSend}>
          <span>{t("chat.send")}</span>
          <span>↗</span>
        </button>
      </form>
    </div>
  );
};