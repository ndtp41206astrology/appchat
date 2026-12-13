import { MessageBubbleContainer as MessageBubble } from "./MessageBubbleContainer";
import { useMessageScroll } from "../hooks/useMessageScroll";
import type { MessageListProps } from "../types/chat";
import { useTranslation } from "react-i18next";
import { useRef } from "react";
import {useMessageSeen} from "../hooks/useMessageSeen.ts";
import {PinnedMessageBar} from "./PinnedMessageBar.tsx";
import {ArrowDown} from "lucide-react";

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
                                                          onCallBack, onRecall,onEdit,onPin,
}) => {
  const { t } = useTranslation();
  const stackRef = useRef<HTMLDivElement>(null);
  const {
    viewportRef,
    sortedMessages,
    handleScroll,
    scrollToBottom,
    showScrollButton,
  } = useMessageScroll(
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
    : sortedMessages;const jumpToMessage = (messageId: string | number) => {
    const target = document.getElementById(
        `chat-message-${encodeURIComponent(String(messageId))}`
    );

    if (!target || !viewportRef.current?.contains(target)) {
      return;
    }

    target.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    target.animate(
        [
          {
            backgroundColor: "transparent",
          },
          {
            backgroundColor: "rgba(124, 58, 237, 0.15)",
          },
          {
            backgroundColor: "transparent",
          },
        ],
        {
          duration: 1800,
          easing: "ease-in-out",
        }
    );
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
  const pinnedMessage = sortedMessages.find(
      (message) => message.isPinned && !message.isRecalled
  );

  return (
      <>
        {pinnedMessage && onPin && !searchQuery.trim() && (
            <PinnedMessageBar
                message={pinnedMessage}
                onJump={() =>
                    (onJumpToMessage ?? jumpToMessage)(
                        pinnedMessage.id
                    )
                }
                onUnpin={() => onPin(pinnedMessage)}
            />
        )}
          <div className="relative flex min-h-0 flex-1 flex-col">
    <div
        className="message-area min-h-0 flex-1 overflow-y-auto"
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
                    onEdit={onEdit}
                    onPin={onPin}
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
        {/* Cuộn xuống tin nhắn mới nhất */}
        <button
            type="button"
            onClick={scrollToBottom}
            title={t("chat.scroll_to_bottom")}
            aria-label={t("chat.scroll_to_bottom")}
            tabIndex={showScrollButton ? 0 : -1}
            aria-hidden={!showScrollButton}
            className={`
            absolute bottom-5  left-1/2 -translate-x-1/2 z-30
            grid size-11 place-items-center
            rounded-full border border-[var(--border)]
            bg-[var(--card-bg)]
            text-[var(--accent)]
            shadow-[0_4px_16px_rgba(0,0,0,0.14)]
            cursor-pointer
            transition-all duration-200
            hover:scale-110
            hover:bg-[var(--accent)]
            hover:text-white
            active:scale-95
            ${
                showScrollButton
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
            }
        `}
        >
          <ArrowDown size={21} strokeWidth={2.2} />
        </button>
      </div>
    </>
  );

};
export default MessageList;
