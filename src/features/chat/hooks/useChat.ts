import { isValiUserName } from './../../../utils/validations';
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
import {
  markConversationRead,
  setBlockedBy,
  setSelectedConversation,
  syncConversationActivity,
} from "../../../store/slices/contactSlice.ts";
import type {
  ChatAttachment,
  ChatMessage,
  IncomingChatNotification,
  RoomMember,
} from "../types/chat";
import { websocketService } from "../../../services/websocket/websocket";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";
import { normalizeIncomingMessage } from "../utils/normalizeIncomingMessage.ts";
import { BLOCK_CMD, isControlMessage } from "../utils/blockControl";
import { isConversationMutedMock } from "../services/mockConversationMuteApi";

const EMPTY_MESSAGES: ChatMessage[] = [];

const isSameUser = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;

const deduplicateRoomMembers = (rawMembers: RoomMember[]): RoomMember[] => {
  const seen = new Set<string>();
  const unique: RoomMember[] = [];

  for (const member of rawMembers) {
    const rawName = typeof member === "string" ? member : (member?.name ?? "");
    const cleanName = rawName.trim();
    const key = cleanName.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(
      typeof member === "string"
        ? ({ name: cleanName } as unknown as RoomMember)
        : { ...member, name: cleanName },
    );
  }
  return unique;
};

export const useChat = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { conversations, blockedUsers, blockedBy } = useSelector(
    (state: RootState) => state.contact,
  );

  const {
    activeConversationId,
    messagesByConversation,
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

  // key lưu tn 
  const activeKey = conversation
    ? `${conversation.type}-${conversation.name}`
    : null;

  const messages = activeKey
    ? (messagesByConversation[activeKey] ?? EMPTY_MESSAGES)
    : EMPTY_MESSAGES;

  const isBlockedConversation =
    conversation?.type === 0 &&
    blockedUsers.some((u) => isSameUser(u, conversation.name));

  const visibleMessages = useMemo(
    () =>
      isBlockedConversation
        ? messages.filter((m) => m.name === currentUsername)
        : messages,
    [messages, isBlockedConversation, currentUsername],
  );

  const messagesByConversationRef = useRef(messagesByConversation);
  messagesByConversationRef.current = messagesByConversation;

  const blockedUsersRef = useRef(blockedUsers);
  blockedUsersRef.current = blockedUsers;

  const skipNextSendErrorRef = useRef(false);

  const [roomMembers, setRoomMembers] = useState<Record<string, RoomMember[]>>({});

  const conversationName = conversation?.name;
  const conversationType = conversation?.type;
  const historyEvent =
    conversationType === 1 ? "GET_ROOM_CHAT_MES" : "GET_PEOPLE_CHAT_MES";
  const pendingPage = useRef<{
    event: string;
    key: string;
    page: number;
    cancelled: boolean;
  } | null>(null);

  const [historyError, setHistoryError] = useState("");
  const [sendError, setSendError] = useState("");
  const [incomingNotification, setIncomingNotification] =
    useState<IncomingChatNotification | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setHistoryError("");

    const loadFirstPage = () => {
      console.log(
        "Tải lịch sử:",
        conversationName,
        conversationType,
        historyEvent,
      );

      if (!conversationName || !activeKey) return;

      dispatch(setLoading(true));
      pendingPage.current = {
        event: historyEvent,
        page: 1,
        key: activeKey,
        cancelled: false,
      };

      const sent = websocketService.send(historyEvent, {
        name: conversationName,
        page: 1,
      });

      if (!sent) {
        pendingPage.current = null;
        dispatch(setLoading(false));
        setHistoryError("Chưa kết nối được với máy chủ.");
      }
    };

    const handleHistoryResponse = (
      
      res: WsResponsePayload<
        | ChatMessage[]
        | {
            name?:string;
            chatData?: ChatMessage[];
            chatMess?: ChatMessage[];
            user?: RoomMember[];
            userList?: RoomMember[];
          }
      >,
    ) => {
      const request = pendingPage.current;
      if (!request || request.event !== res.event) return;

      const resName = !Array.isArray(res.data) ? res.data?.name :undefined;
      if(resName && !isSameUser(resName, conversationName ?? "")) return;

      pendingPage.current = null;

      if (request.cancelled) {
        loadFirstPage();
        return;
      }
      const rawMessages = Array.isArray(res.data)
        ? res.data
        : (res.data?.chatData ?? res.data?.chatMess);

      if (res.status !== "success" || !Array.isArray(rawMessages)) {
        dispatch(setLoading(false));
        dispatch(setLoadingOlder(false));
        setHistoryError("Không tải được lịch sử tin nhắn.");
        return;
      }

      // cập nhật thành viên trong phòng chat
      if (res.event === "GET_ROOM_CHAT_MES" && !Array.isArray(res.data)) {
        const roomUsers = Array.isArray(res.data?.userList)
          ? res.data.userList
          : Array.isArray(res.data?.user)
            ? res.data.user
            : null;

        if (roomUsers) {
          setRoomMembers((prev) => ({
            ...prev,
            [request.key]: deduplicateRoomMembers(roomUsers),
          }));
        }
      }

      const history: ChatMessage[] = [];
      for (const item of rawMessages) {
        const message = normalizeIncomingMessage(item);
        if (message) {
          history.push(message);
        }
      }

      if (request.page === 1 && conversationType === 0 && conversationName) {
        const lastControl = [...history]
          .reverse()
          .find((m) => m.name === conversationName && isControlMessage(m.mes));
        if (lastControl) {
          dispatch(
            setBlockedBy({
              username: conversationName,
              blocked: lastControl.mes === BLOCK_CMD,
            }),
          );
        }
      }

      const visibleHistory = history.filter((m) => !isControlMessage(m.mes));

      if (request.page === 1) {
        dispatch(setMessages({ key: request.key, messages: visibleHistory }));

        // tìm tin nhắn mới nhất cua mỗi conversation
        const lastMessage = [...visibleHistory].sort(
          (a, b) =>
            (Date.parse(b.createAt) || 0) - (Date.parse(a.createAt) || 0),
        )[0];

        if (lastMessage && conversationName) {
          dispatch(
            syncConversationActivity({
              message: lastMessage,
              currentUsername,
              activeConversationName: activeConversationId,
              fallbackKey: conversationName,
            }),
          );
        }
      } else {
        dispatch(
          prependMessages({ key: request.key, messages: visibleHistory }),
        );
      }
    };

    websocketService.on("GET_PEOPLE_CHAT_MES", handleHistoryResponse);
    websocketService.on("GET_ROOM_CHAT_MES", handleHistoryResponse);

    if (!pendingPage.current) {
      loadFirstPage();
    } else if (conversationName && conversationType === 0) {
      dispatch(setLoading(true));
    }

    return () => {
      if (pendingPage.current) {
        pendingPage.current.cancelled = true;
      }
      websocketService.off("GET_PEOPLE_CHAT_MES", handleHistoryResponse);
      websocketService.off("GET_ROOM_CHAT_MES", handleHistoryResponse);
    };
  }, [
    activeKey,
    conversationName,
    conversationType,
    historyEvent,
    currentUsername,
    activeConversationId,
    dispatch,
    retryCount,
  ]);

  useEffect(() => {
    if (!currentUsername) return;

    const handleIncomingMessage = (res: WsResponsePayload<unknown>) => {
      if (res.status === "error") {
        if (skipNextSendErrorRef.current) {
          skipNextSendErrorRef.current = false;
          return;
        }
        setSendError(
          res.mes === "You are not in this room!"
            ? "Bạn chưa tham gia nhóm này."
            : "Không thể gửi tin nhắn. Vui lòng thử lại.",
        );
        return;
      }

      if (res.status !== "success") return;
      const message = normalizeIncomingMessage(res.data);
      if (!message) return;

      if (isControlMessage(message.mes)) {
        if (
          message.type === 0 &&
          message.to === currentUsername &&
          message.name !== currentUsername
        ) {
          dispatch(
            setBlockedBy({
              username: message.name,
              blocked: message.mes === BLOCK_CMD,
            }),
          );
        }
        return;
      }

      // chặn tin nhắn
      if (
        message.type === 0 &&
        message.to === currentUsername &&
        blockedUsersRef.current.some((u) => isSameUser(u, message.name))
      ) {
        return;
      }
      let name: string;
      if (message.type === 1 || message.name === currentUsername) {
        name = message.to;
      } else if (message.to === currentUsername) {
        name = message.name;
      } else {
        return;
      }

      const key = `${message.type}-${name}`;
      const cachedMessages =
        messagesByConversationRef.current[key] ?? EMPTY_MESSAGES;

      if (message.name !== currentUsername && !isConversationMutedMock(name)) {
        const attachmentPreview = message.attachments?.[0];
        const preview =
          message.mes.trim() ||
          (attachmentPreview?.kind === "image"
            ? "Đã gửi hình ảnh"
            : attachmentPreview
              ? `Đã gửi tài liệu: ${attachmentPreview.name}`
              : "Tin nhắn mới");
        setIncomingNotification({
          id: `${message.id}-${Date.now()}`,
          conversationName: name,
          senderName: message.name,
          preview,
        });
      }
      const echoesOptimisticMessage =
        message.name === currentUsername &&
        cachedMessages.some(
          (localMessage) =>
            typeof localMessage.id === "number" &&
            localMessage.id < 0 &&
            localMessage.name === message.name &&
            localMessage.to === message.to &&
            localMessage.mes === message.mes &&
            Math.abs(
              Date.parse(localMessage.createAt) - Date.parse(message.createAt),
            ) < 60_000 &&
            JSON.stringify(localMessage.attachments ?? []) ===
              JSON.stringify(message.attachments ?? []),
        );

      if (!echoesOptimisticMessage) {
        console.log("Nhận tin nhắn:", key, message);
        dispatch(appendMessage({ key, message }));
      }

      dispatch(
        syncConversationActivity({
          message,
          currentUsername,
          activeConversationName: activeConversationId,
          fallbackKey: name,
        }),
      );
    };

    websocketService.on("SEND_CHAT", handleIncomingMessage);
    return () => websocketService.off("SEND_CHAT", handleIncomingMessage);
  }, [activeConversationId, currentUsername, dispatch]);

  // cập nhật lại danh sách tv khi có ng rời/tham gia phòng
  useEffect(() => {
    if (!conversationName || !activeKey || conversationType !== 1) return;

    const syncRoomMembers = (
      res: WsResponsePayload<{
        name?: string;
        user?: RoomMember[];
        userList?: RoomMember[];
      }>,
      isLeaveEvent: boolean,
    ) => {
      if (res.status !== "success") return;

      const roomName = res.data?.name;
      if (roomName && roomName !== conversationName) return;

      const members = Array.isArray(res.data?.userList)
        ? res.data.userList
        : Array.isArray(res.data?.user)
          ? res.data.user
          : null;

      if (members && !isLeaveEvent) {
        setRoomMembers((prev) => ({
          ...prev,
          [activeKey]: deduplicateRoomMembers(members),
        }));
        return;
      }

      // Nếu event rời phòng không kèm danh sách thành viên mới thì gọi lại lịch sử/thông tin phòng trang 1
      if (!pendingPage.current) {
        websocketService.send("GET_ROOM_CHAT_MES", {
          name: conversationName,
          page: 1,
        });
      }
    };

    const handleJoinRoom = (
      res: WsResponsePayload<{
        name?: string;
        user?: RoomMember[];
        userList?: RoomMember[];
      }>,
    ) => syncRoomMembers(res, false);

    const handleOutRoom = (
      res: WsResponsePayload<{
        name?: string;
        user?: RoomMember[];
        userList?: RoomMember[];
      }>,
    ) => syncRoomMembers(res, true);

    websocketService.on("JOIN_ROOM", handleJoinRoom);
    websocketService.on("OUT_ROOM", handleOutRoom);

    return () => {
      websocketService.off("JOIN_ROOM", handleJoinRoom);
      websocketService.off("OUT_ROOM", handleOutRoom);
    };
  }, [activeKey, conversationName, conversationType]);

  const loadOlderMessages = () => {
    if (!conversationName || !activeKey) return;
    if (page < 1 || !hasMore || pendingPage.current !== null) return;

    const nextPage = page + 1;
    setHistoryError("");

    pendingPage.current = {
      event: historyEvent,
      key: activeKey,
      page: nextPage,
      cancelled: false,
    };

    const sent = websocketService.send(historyEvent, {
      name: conversationName,
      page: nextPage,
    });

    if (!sent) {
      pendingPage.current = null;
      setHistoryError("Chưa kết nối được với máy chủ.");
      return;
    }

    dispatch(setLoadingOlder(true));
  };

  // nếu có lỗi thì tải lại 
  const retryHistory = () => {
    if (page > 0) {
      loadOlderMessages();
    } else {
      setRetryCount((count) => count + 1);
    }
  };

  // Đánh dẫu đã đọc tin nhắn
  const handleSelectConversation = (name: string) => {
    const targetObj = conversations.find((c) => c.name === name) ?? null;
    dispatch(setSelectedConversation(targetObj));
    dispatch(selectConversation(name));
    dispatch(markConversationRead(name));
  };

  const currentRoomMembers =
    activeKey && conversation?.type === 1 && roomMembers[activeKey]
      ? deduplicateRoomMembers(roomMembers[activeKey])
      : undefined;

  // Gửi tin nhắn văn bản hoặc kèm file đính kèm, cập nhật optimistic UI ngay lập tức
  const handleSendMessage = (
    text: string,
    attachments: ChatAttachment[] = [],
  ) => {
    if (!conversation || !activeKey) return false;
    setSendError("");

    if (conversation.type === 0) {
      if (blockedUsers.some((u) => isSameUser(u, conversation.name))) {
        setSendError("chat.blocked_send_error");
        return false;
      }
      if (blockedBy.some((u) => isSameUser(u, conversation.name))) {
        setSendError("chat.blocked_by_error");
        return false;
      }
    }

    let content = text;
    if (attachments.length > 0) {
      content = JSON.stringify({
        text: text,
        attachments: attachments,
      });
    }

    const sent = websocketService.send("SEND_CHAT", {
      type: conversation.type == 1 ? "room" : "people",
      to: conversation.name,
      mes: content,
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

    dispatch(appendMessage({ key: activeKey, message }));
    dispatch(
      syncConversationActivity({
        message,
        currentUsername,
        activeConversationName: activeConversationId,
        fallbackKey: conversation.name,
      }),
    );
    websocketService.send("GET_USER_LIST");
    return true;
  };

  const dismissIncomingNotification = useCallback(
    () => setIncomingNotification(null),
    [],
  );

  return {
    conversations,
    activeConversationId,
    messages: visibleMessages,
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
    sendError,
    incomingNotification,
    dismissIncomingNotification,
    roomMembers: currentRoomMembers,
  };
};