import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject, } from "react";
import type { ChatMessage } from "../types/chat";

export const useMessageScroll = (
  conversationId: string,
  messages: ChatMessage[],
  isLoading: boolean,
  isLoadingOlder: boolean,
  loadOlderMessages: () => void,
  contentRef?: RefObject<HTMLElement|null>,
) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  const previousFirstId = useRef<string | number | undefined>(undefined);
  const previousLastId = useRef<string | number | undefined>(undefined);
  const previousConversation = useRef(conversationId);
  const nearBottom = useRef(true);

  const sortedMessages = useMemo(() => {
    return [...messages].sort((a, b) => {
      const aTime = Date.parse(a.createAt || "");
      const bTime = Date.parse(b.createAt || "");
      if (Number.isNaN(aTime) || Number.isNaN(bTime))
        return (a.createAt || "").localeCompare(b.createAt || "");
      return aTime - bTime;
    });
  }, [messages]);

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
    } else if (
      sortedMessages.length > 0 &&
      firstId !== previousFirstId.current &&
      previousFirstId.current
    ) {
      viewport.scrollTop += viewport.scrollHeight - previousHeight.current;
    } else if (lastId !== previousLastId.current && nearBottom.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }

    previousFirstId.current = firstId;
    previousLastId.current = lastId;
    previousHeight.current = viewport.scrollHeight;
  }, [
    conversationId,
    isLoading,
    isLoadingOlder,
    messages.length,
    sortedMessages,
  ]);
  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef?.current;

    if (!viewport || isLoading || isLoadingOlder) return;

    // Tải thêm nếu chưa đủ chiều cao khung chat
    if (viewport.scrollHeight <= viewport.clientHeight) {
      loadOlderMessages();
    }

    if (!content || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (nearBottom.current) {
        viewport.scrollTop = viewport.scrollHeight;
        previousHeight.current = viewport.scrollHeight;
      }
    });

    observer.observe(content);

    return () => observer.disconnect();
  }, [
    contentRef,
    conversationId,
    isLoading,
    isLoadingOlder,
    sortedMessages,
    loadOlderMessages,
  ]);
  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    nearBottom.current =
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 100;

    if (viewport.scrollTop <= 12) {
      loadOlderMessages();
    }
  };

  return { viewportRef, sortedMessages, handleScroll };
};
