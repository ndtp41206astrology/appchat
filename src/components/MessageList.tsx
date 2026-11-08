import { useLayoutEffect, useMemo, useRef } from 'react';
import type { ChatMessage } from '../store/slices/chatSlice';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  conversationId: string;
  conversationType: 0 | 1;
  messages: ChatMessage[];
  currentUsername: string;
  isLoading: boolean;
  isLoadingOlder: boolean;
}

export const MessageList = ({ conversationId, conversationType, messages, currentUsername, isLoading, isLoadingOlder }: MessageListProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  const previousFirstId = useRef<string | undefined>(undefined);
  const previousLastId = useRef<string | undefined>(undefined);
  const previousConversation = useRef(conversationId);
  const nearBottom = useRef(true);
  const sortedMessages = useMemo(() => [...messages].sort((a, b) => {
    const aTime = Date.parse(a.createAt);
    const bTime = Date.parse(b.createAt);
    if (Number.isNaN(aTime) || Number.isNaN(bTime)) return a.createAt.localeCompare(b.createAt);
    return aTime - bTime;
  }), [messages]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (previousConversation.current !== conversationId) {
      previousConversation.current = conversationId;
      previousFirstId.current = undefined;
      previousLastId.current = undefined;
      nearBottom.current = true;
      viewport.scrollTop = 0;
    }

    const firstId = sortedMessages[0]?.id;
    const lastId = sortedMessages[sortedMessages.length - 1]?.id;
    if (!isLoading && sortedMessages.length && !previousFirstId.current) {
      viewport.scrollTop = viewport.scrollHeight;
    } else if (sortedMessages.length > 0 && firstId !== previousFirstId.current && previousFirstId.current) {
      viewport.scrollTop += viewport.scrollHeight - previousHeight.current;
    } else if (lastId !== previousLastId.current && nearBottom.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }

    previousFirstId.current = firstId;
    previousLastId.current = lastId;
    previousHeight.current = viewport.scrollHeight;
    return () => { previousHeight.current = viewport.scrollHeight; };
  }, [conversationId, isLoading, isLoadingOlder, messages.length, sortedMessages]);

  const updateScrollPosition = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    nearBottom.current = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 100;
  };

  return (
    <div className="message-area" ref={viewportRef} onScroll={updateScrollPosition} aria-live="polite">
      <div className="date-divider"><span>HÔM NAY</span></div>
      {isLoadingOlder ? <div className="older-loading" role="status">Đang tải tin nhắn cũ…</div> : null}
      {isLoading ? <div className="message-loading" role="status">Đang tải tin nhắn…</div> : sortedMessages.length ? <div className="message-stack">{sortedMessages.map((message) => <MessageBubble key={message.id} message={message} currentUsername={currentUsername} conversationType={conversationType} />)}</div> : <div className="chat-empty-inline"><span className="empty-sparkle">✦</span><strong>Chưa có tin nhắn</strong><span>Hãy gửi tin nhắn đầu tiên để bắt đầu cuộc trò chuyện.</span></div>}
    </div>
  );
};
