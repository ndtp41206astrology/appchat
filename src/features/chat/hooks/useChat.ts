import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../store/ index";
import {
  appendMessage,
  prependMessages,
  selectConversation,
  setLoading,
  setLoadingOlder,
  setMessages,
} from "../../../store/slices/chatSlice";
import type { ChatAttachment, ChatMessage } from "../types/chat";
import { websocketService } from "../../../services/websocket/websocket";
import { useEffect, useRef, useState } from "react";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";

const normalizeIncomingMessage = (
  value: unknown,
  fallbackType: 0 | 1,
): ChatMessage | null => {
  if (!value || typeof value !== "object") return null;
  const wrapper = value as Record<string, unknown>;
  const raw = (wrapper.message && typeof wrapper.message === "object"
    ? wrapper.message
    : wrapper) as Record<string, unknown>;
  if (
    (typeof raw.id !== "string" && typeof raw.id !== "number") ||
    typeof raw.name !== "string" ||
    typeof raw.to !== "string" ||
    typeof raw.createAt !== "string"
  ) {
    return null;
  }

  const rawType = raw.type;
  const type: 0 | 1 = rawType === 0 || rawType === 1
    ? rawType
    : rawType === "room" ? 1 : rawType === "people" ? 0 : fallbackType;
  const attachments = Array.isArray(raw.attachments)
    ? raw.attachments.flatMap((item): ChatAttachment[] => {
        if (!item || typeof item !== "object") return [];
        const attachment = item as Record<string, unknown>;
        if (
          (attachment.kind !== "image" && attachment.kind !== "document") ||
          typeof attachment.url !== "string" ||
          typeof attachment.name !== "string"
        ) return [];
        return [{
          kind: attachment.kind,
          url: attachment.url,
          name: attachment.name,
          format: typeof attachment.format === "string" ? attachment.format : "",
          mimeType: typeof attachment.mimeType === "string" ? attachment.mimeType : undefined,
          size: typeof attachment.size === "number" ? attachment.size : undefined,
        }];
      })
    : undefined;

  return {
    id: raw.id,
    name: raw.name,
    to: raw.to,
    mes: typeof raw.mes === "string" ? raw.mes : "",
    createAt: raw.createAt.replace(" ", "T"),
    type,
    ...(attachments?.length ? { attachments } : {}),
  };
};

export const useChat = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { conversations } = useSelector((state: RootState) => state.contact);

  const {
    activeConversationId,
    messages,
    isLoading,
    isLoadingOlder,
    page,
    hasMore,
  } = useSelector((state: RootState) => state.chat);

  const currentUsername = useSelector(
    (state: RootState) => state.auth.user?.username || "",
  );
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const conversationIndex = conversations.findIndex(
    (item) => item.name === activeConversationId,
  );
  const conversation = conversations[conversationIndex];

  const conversationName = conversation?.name;
  const conversationType = conversation?.type;
  const pendingPage = useRef<{ page: number; cancelled: boolean }>(null);

  const [historyError, setHistoryError] = useState("");
  const [retryCount, setRetryCount] = useState(0);


  useEffect(() => {
    const event = "GET_PEOPLE_CHAT_MES";
    setHistoryError("");

    const loadFirstPage = () => {
      if (!conversationName || conversationType !== 0) return;

      dispatch(setLoading(true));
      pendingPage.current = { page: 1, cancelled: false };

      const sent = websocketService.send(event, {
        name: conversationName,
        page: 1,
      });

      if (!sent) {
        pendingPage.current = null;
        dispatch(setLoading(false));
        setHistoryError("Chưa kết nối được với máy chủ.");
      }
    };

    const handleHistoryResponse = (res: WsResponsePayload<ChatMessage[]>) => {
      const request = pendingPage.current;
      if (!request) return;

      pendingPage.current = null;

      if (request.cancelled) {
        loadFirstPage();
        return;
      }

      if (res.status !== "success" || !Array.isArray(res.data)) {
        dispatch(setLoading(false));
        dispatch(setLoadingOlder(false));
        setHistoryError("Không tải được lịch sử tin nhắn.");
        return;
      }

      const history = res.data.map((message) => ({
        id: message.id,
        name: message.name,
        type: message.type,
        to: message.to,
        createAt: message.createAt.replace(" ", "T"),
        mes: message.mes,
        attachments: message.attachments,
      }));

      if (request.page === 1) {
        dispatch(setMessages(history));
      } else {
        dispatch(prependMessages(history));
      }
    };

    websocketService.on(event, handleHistoryResponse);

    if (!pendingPage.current) {
      loadFirstPage();
    } else if (conversationName && conversationType === 0) {
      dispatch(setLoading(true));
    }

    return () => {
      if (pendingPage.current) {
        pendingPage.current.cancelled = true;
      }
      websocketService.off(event, handleHistoryResponse);
    };
  }, [conversationName, conversationType, dispatch, retryCount]);

  useEffect(() => {
    if (!conversationName || conversationType === undefined) return;

    const handleIncomingMessage = (res: WsResponsePayload<unknown>) => {
      if (res.status !== "success") return;
      const message = normalizeIncomingMessage(res.data, conversationType);
      if (!message || message.type !== conversationType) return;
      const belongsToConversation = conversationType === 1
        ? message.to === conversationName
        : message.to === conversationName || message.name === conversationName;
      if (!belongsToConversation) return;

      const echoesOptimisticMessage = message.name === currentUsername &&
        messagesRef.current.some((localMessage) =>
          typeof localMessage.id === "number" &&
          localMessage.id < 0 &&
          localMessage.name === message.name &&
          localMessage.to === message.to &&
          localMessage.mes === message.mes &&
          Math.abs(Date.parse(localMessage.createAt) - Date.parse(message.createAt)) < 60_000 &&
          JSON.stringify(localMessage.attachments ?? []) === JSON.stringify(message.attachments ?? []),
        );
      if (!echoesOptimisticMessage) dispatch(appendMessage(message));
    };

    websocketService.on("SEND_CHAT", handleIncomingMessage);
    return () => websocketService.off("SEND_CHAT", handleIncomingMessage);
  }, [conversationName, conversationType, currentUsername, dispatch]);

  const loadOlderMessages = () => {
    if (!conversationName || conversationType !== 0) return;
    if (page < 1 || !hasMore || pendingPage.current !== null) return;

    const nextPage = page + 1;
    pendingPage.current = { page: nextPage, cancelled: false };

    const sent = websocketService.send("GET_PEOPLE_CHAT_MES", {
      name: conversationName,
      page: nextPage,
    });
    if (!sent) {
      pendingPage.current = null;
    } else {
      dispatch(setLoadingOlder(true));
    }
  };

  const retryHistory = () => {
    if (page > 0) {
      loadOlderMessages();
    } else {
      setRetryCount((count) => count + 1);
    }
  };

  const handleSelectConversation = (name: string) => {
    dispatch(selectConversation(name));
  };

  const handleSendMessage = (text: string, attachments: ChatAttachment[] = []) => {
    if (!conversation) return false;

    const sent = websocketService.send("SEND_CHAT", {
      type: conversation.type == 1 ? "room" : "people",
      to: conversation.name,
      mes: text,
      ...(attachments.length ? { attachments } : {}),
    });
    if (!sent) return false;

    const message: ChatMessage = {
      id: -Date.now(),
      name: currentUsername,
      to: conversation.name,
      mes: text,
      createAt: new Date().toISOString(),
      type: conversation.type,
      ...(attachments.length ? { attachments } : {}),
    };

    dispatch(appendMessage(message));
    websocketService.send("GET_USER_LIST");
    return true;
  };

  return {
    conversations,
    activeConversationId,
    messages,
    isLoading,
    isLoadingOlder,
    currentUsername,
    conversation,
    conversationIndex,
    handleSelectConversation,
    handleSendMessage,
    loadOlderMessages,
    historyError,
    retryHistory,
  };
};
