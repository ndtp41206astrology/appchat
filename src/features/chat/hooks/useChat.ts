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
import type { ChatMessage } from "../types/chat";
import { websocketService } from "../../../services/websocket/websocket";
import { useEffect, useRef, useState } from "react";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";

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

  const handleSendMessage = (text: string) => {
    if (!conversation) return;

    websocketService.send("SEND_CHAT", {
      type: conversation.type == 1 ? "room" : "people",
      to: conversation.name,
      mes: text,
    });

    const message: ChatMessage = {
      id: -Date.now(),
      name: currentUsername,
      to: conversation.name,
      mes: text,
      createAt: new Date().toISOString(),
      type: conversation.type,
    };

    dispatch(appendMessage(message));
    websocketService.send("GET_USER_LIST");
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
