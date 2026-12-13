import { MessageBubbleContainer as MessageBubble } from "./MessageBubbleContainer";
import { useMessageScroll } from "../hooks/useMessageScroll";
import type { MessageListProps } from "../types/chat";
import { useTranslation } from "react-i18next";
import { useRef } from "react";
import {useMessageSeen} from "../hooks/useMessageSeen.ts";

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
  searchQuery = "",
  onReply,
  onForward,
  onToggleReaction,
  onJumpToMessage,
                                                          onCallBack, onRecall,
}) => {
  const { t } = useTranslation();
  const stackRef = useRef<HTMLDivElement>(null);
  const { viewportRef, sortedMessages, handleScroll } = useMessageScroll(
    conversationId,
    messages,
    isLoading,
    isLoadingOlder,
    loadOlderMessages,
    stackRef,
  );
  useMessageSeen(
      sortedMessages,
      currentUsername,
      conversationId,
      conversationType === 0 &&
      !isLoading &&
      !searchQuery.trim()
  );
  const filteredMessages = searchQuery.trim()
    ? sortedMessages.filter((message) =>
        message.mes.toLocaleLowerCase().includes(searchQuery.trim().toLocaleLowerCase()),
      )
    : sortedMessages;
  const jumpToMessage = (messageId: string | number) => {
    const target = document.getElementById(`chat-message-${encodeURIComponent(String(messageId))}`);
    if (target && viewportRef.current?.contains(target)) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  const findReplyTarget = (message: typeof messages[number]) => {
    const reply = message.replyTo;
    if (!reply) return;

    return filteredMessages.find(
        (item) =>
            String(item.id) === String(reply.id) ||
            (reply.clientId && item.clientId === reply.clientId)
    );
  };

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
      {isLoading && messages.length === 0 ? (
        <div className="message-loading" role="status">
          Đang tải tin nhắn…
        </div>
      ) : filteredMessages.length ? (
        <div className="message-stack" ref={stackRef}>
          {filteredMessages.map((message) => {
            const target = findReplyTarget(message);

            return (
                <MessageBubble
                    key={message.id}
                    message={message}
                    currentUsername={currentUsername}
                    conversationType={conversationType}
                    searchQuery={searchQuery}
                    onReply={onReply}
                    onForward={onForward}
                    onToggleReaction={onToggleReaction}
                    replyTargetExists={!!target}
                    onJumpToMessage={() => {
                      if (target) {
                        (onJumpToMessage ?? jumpToMessage)(target.id);
                      }
                    }}
                    onCallBack={onCallBack}
                    onRecall={onRecall}
                />
            );
          })}
        </div>
      ) : searchQuery.trim() ? (
        <div className="message-search-empty" role="status">
          <strong>{t("chat.search_no_results_title")}</strong>
          <span>{t("chat.search_no_results_desc")}</span>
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
