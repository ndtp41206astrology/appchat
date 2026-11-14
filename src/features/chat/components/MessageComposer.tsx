import type { MessageComposerProps } from "../types/chat";
import React, { useState, type FormEvent } from "react";

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSendMessage,
}) => {
  const [draft, setDraft] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft("");
  };
  return (
    <form className="message-composer" onSubmit={handleSubmit}>
      <button type="button" className="attach-button" aria-label="Đính kèm">
        ＋
      </button>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Nhập tin nhắn..."
        aria-label="Nội dung tin nhắn"
      />
      <button className="send-button" type="submit" disabled={!draft.trim()}>
        <span>Gửi</span>
        <span>↗</span>
      </button>
    </form>
  );
};
