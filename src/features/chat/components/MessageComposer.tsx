import { useMessageComposer } from "../hooks/useMessageComposer.ts";
import type { MessageComposerProps } from "../types/chat.ts";
import { AttachmentPreview } from "./AttachmentPreview.tsx";
import { StickerPicker } from "./StickerPicker.tsx";
import { ImagePlus, Mic, Paperclip, Smile, Square, Sticker, Trash2, X } from "lucide-react";
import EmojiPicker from "emoji-picker-react";

export const MessageComposer = ({
  onSendMessage,
  replyTarget,
  onCancelReply,
}: MessageComposerProps) => {
  const {
    t,
    draft,
    sendError,
    selectionError,
    images,
    documents,
    voice,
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
    handleSelectEmoji,
    isEmojiOpen,
    toggleEmojiPicker,
    replyTarget: activeReplyTarget,
    onCancelReply: cancelReply,
    textareaRef,
  } = useMessageComposer(onSendMessage, replyTarget, onCancelReply);
  return (
    <div className="composer-shell relative">
      {activeReplyTarget && (
        <div className="mx-3 mb-2 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 sm:mx-7">
          <span
            className="h-9 w-0.5 shrink-0 rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[var(--accent)]">
              {t("chat.replying_to", { name: activeReplyTarget.name })}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--text)]">
              {activeReplyTarget.mes ||
                (activeReplyTarget.attachments?.length
                  ? t("chat.reply_attachment")
                  : t("chat.reply_empty_original"))}
            </p>
          </div>
          <button
            type="button"
            onClick={cancelReply}
            aria-label={t("chat.cancel_reply")}
            className="grid size-8 shrink-0 place-items-center rounded-full text-[var(--text)] transition hover:bg-[var(--card-bg)] hover:text-[var(--accent)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <AttachmentPreview
        images={images}
        documents={documents}
        removeImage={removeImage}
        removeDocument={removeDocument}
      />
      {(voice.recording || voice.uploading || voice.previewUrl || voice.error) && (
        <div className="mx-3 mb-2 flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 sm:mx-7">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--accent-bg)] text-[var(--accent)]"><Mic size={17} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--text-h)]">
              {voice.recording ? `${t("chat.voice_recording")} · ${voice.duration}` : voice.uploading ? t("chat.voice_uploading") : voice.error || t("chat.voice_ready")}
            </p>
            {voice.previewUrl && !voice.error && <audio className="mt-1 h-8 w-full max-w-sm" controls src={voice.previewUrl} aria-label={t("chat.voice_preview")} />}
            {voice.error && <p role="alert" className="mt-0.5 text-xs text-[var(--danger)]">{voice.error}</p>}
          </div>
          {voice.recording ? (
            <button type="button" onClick={voice.stopRecording} aria-label={t("chat.voice_stop")} className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--danger)] text-white"><Square size={14} fill="currentColor" aria-hidden="true" /></button>
          ) : (
            <button type="button" onClick={voice.clearVoice} aria-label={t("chat.remove_voice")} disabled={voice.uploading} className="grid size-9 shrink-0 place-items-center rounded-full text-[var(--text-subtle)] transition hover:bg-[var(--card-bg)] hover:text-[var(--danger)] disabled:opacity-50"><Trash2 size={16} aria-hidden="true" /></button>
          )}
        </div>
      )}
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
        <div
          data-emoji-picker
          className="absolute bottom-full right-14 z-40 mb-2 w-[300px]"
        >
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
          className="attach-button"
          aria-label={t("chat.voice_record")}
          title={t("chat.voice_record")}
          disabled={voice.recording || voice.uploading || Boolean(voice.previewUrl)}
          onClick={voice.startRecording}
        >
          <Mic size={18} />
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
            ref={textareaRef}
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
