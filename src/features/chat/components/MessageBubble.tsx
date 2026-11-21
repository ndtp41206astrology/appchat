import type { ChatMessage } from "../types/chat";
import type { ReactNode } from "react";

interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
  searchQuery?: string;
}

const highlightMatches = (text: string, query: string): ReactNode => {
  const normalizedText = text.toLocaleLowerCase();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return text;

  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  while (matchIndex !== -1) {
    if (matchIndex > cursor) parts.push(text.slice(cursor, matchIndex));
    const end = matchIndex + normalizedQuery.length;
    parts.push(
      <mark className="message-highlight" key={`${matchIndex}-${end}`}>
        {text.slice(matchIndex, end)}
      </mark>,
    );
    cursor = end;
    matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
};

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
  searchQuery = "",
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
        <p className="message-bubble">
          {highlightMatches(message.mes, searchQuery)}
        </p>
        <time className="message-time" dateTime={message.createAt}>
          {formatTime(message.createAt)}
        </time>
      </div>
    </article>
  );
};
