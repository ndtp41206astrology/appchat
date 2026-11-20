import { MessageBubble } from "./MessageBubble";
import { useMessageScroll } from "../hooks/useMessageScroll";
import type { MessageListProps } from "../types/chat";

export const MessageList: React.FC<MessageListProps> = ({
  conversationId,
  conversationType,
  messages,
  currentUsername,
  isLoading,
  isLoadingOlder,
  loadOlderMessages,
  historyError,
  retryHistory,
}) => {
  const { viewportRef, sortedMessages, handleScroll } = useMessageScroll(
    conversationId,
    messages,
    isLoading,
    isLoadingOlder,
    loadOlderMessages,
  );

  return (
    <div
      className="message-area"
      ref={viewportRef}
      onScroll={handleScroll}
      aria-live="polite"
    >
      <div className="date-divider">
        <span>HÔM NAY</span>
      </div>
      {historyError && (
        <div role="alert">
          <p>{historyError}</p>
          <button type="button" onClick={retryHistory}>
            Thử lại
          </button>
        </div>
      )}
      {isLoadingOlder ? (
        <div className="older-loading" role="status">
          Đang tải tin nhắn cũ…
        </div>
      ) : null}
      {isLoading ? (
        <div className="message-loading" role="status">
          Đang tải tin nhắn…
        </div>
      ) : sortedMessages.length ? (
        <div className="message-stack">
          {sortedMessages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              currentUsername={currentUsername}
              conversationType={conversationType}
            />
          ))}
        </div>
      ) : (
        <div className="chat-empty-inline">
          <span className="empty-sparkle">✦</span>
          <strong>Chưa có tin nhắn</strong>
          <span>Hãy gửi tin nhắn đầu tiên để bắt đầu cuộc trò chuyện.</span>
        </div>
      )}
    </div>
  );
};
export default MessageList;
