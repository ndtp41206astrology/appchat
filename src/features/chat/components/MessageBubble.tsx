import type { ChatMessage } from "../types/chat";

interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
}

const formatTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
};

export const MessageBubble = ({
  message,
  currentUsername,
  conversationType,
}: MessageBubbleProps) => {
  const isMine = message.name === currentUsername;

  return (
    <article className={`message-row ${isMine ? "message-row-mine" : ""}`}>
      <div
        className={`message-content ${isMine ? "message-content-mine" : ""}`}
      >
        {conversationType === 1 && !isMine ? (
          <span className="message-sender">{message.name}</span>
        ) : null}
        <p className="message-bubble">{message.mes}</p>
        <time className="message-time" dateTime={message.createAt}>
          {formatTime(message.createAt)}
        </time>
      </div>
    </article>
  );
};
