import { isConversationMutedMock } from './../services/mockConversationMuteApi';
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../store/ index";
import {
  appendMessage,
  hydrateMessageMetadata,
  setMessageMetadata,
  setReplyTarget,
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
  MessageReference,
} from "../types/chat";
import { websocketService } from "../../../services/websocket/websocket";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";
import { normalizeIncomingMessage } from "../utils/normalizeIncomingMessage.ts";
import { BLOCK_CMD, isControlMessage } from "../utils/blockControl";
import { encodeEmoji } from "../utils/emojiMessage.ts";

import { isUserMentioned } from "../../../utils/mention.ts";
import {
  persistMessageMetadata,
  persistReplyTarget,
  readMessageMetadataStore,
} from "../services/mockMessageMetadataStore";
import {
  isReactionMessage,
  useMessageReactions,
} from "./useMessageReactions.ts";
import {isCallMessage} from "../utils/callSignal.ts";
import type {CallHistory} from "../types/call.ts";
import {createCallHistory, getCallHistoryText, parseCallHistory} from "../utils/callHistory.ts";
import {applyRecallMessages, createRecallMessage, isRecallMessage, parseRecallMessage} from "../utils/messageRecall.ts";
import {getSeenMessageId, isSeenMessage, parseSeenMessage} from "../utils/messageSeen.ts";
import {applyEditMessages, canEditText, createEditMessage, isEditMessage, validEditText} from "../utils/messageEdit.ts";
import {canPinMessage, createPinMessage, isPinMessage, splitPinMessages} from "../utils/messagePin.ts";

const EMPTY_MESSAGES: ChatMessage[] = [];

const isSameUser = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;

const deduplicateRoomMembers = (
  rawMembers: (RoomMember | string)[],
): RoomMember[] => {
  const seen = new Set<string>();
  const unique: RoomMember[] = [];

  for (const member of rawMembers) {
    const rawName = typeof member === "string" ? member : (member?.name ?? "");
    if (typeof rawName !== "string") continue;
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
    replyTargetsByConversation,
    messageMetadataByConversation,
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
  // seen tn
  const [seenMessages, setSeenMessages] = useState<
      Record<string, Record<string, boolean>>
  >({});
  // key lưu tn
  const activeKey = conversation
    ? `${conversation.type}-${conversation.name}`
    : null;

  const storedMessages = activeKey
    ? (messagesByConversation[activeKey] ?? EMPTY_MESSAGES)
    : EMPTY_MESSAGES;

  const replyTarget = activeKey
    ? (replyTargetsByConversation[activeKey] ?? null)
    : null;
  const metadata = activeKey
    ? messageMetadataByConversation[activeKey]
    : undefined;
  const messages = useMemo(() => {
    if (!metadata) return storedMessages;
    return storedMessages.map((message) => {
      const saved = metadata[message.clientId ?? String(message.id)];
      return saved ? { ...message, ...saved } : message;
    });
  }, [storedMessages, metadata]);
    const isBlockedByOther = conversation?.type === 0 && blockedBy.some((u)=>isSameUser(u, conversation.name));

  useEffect(() => {
    dispatch(hydrateMessageMetadata(readMessageMetadataStore()));
  }, [dispatch]);

  const saveReply = useCallback(
    (key: string, message: ChatMessage) => {
      if (!message.replyTo || !message.clientId) return;
      const metadata = { replyTo: message.replyTo };
      dispatch(
        setMessageMetadata({ key, messageId: message.clientId, metadata }),
      );
      persistMessageMetadata(key, message.clientId, metadata);
    },
    [dispatch],
  );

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
  const {
    messages: messagesWithoutPin,
    target: pinnedMessageId,
  } = useMemo(() => {
    return splitPinMessages(visibleMessages);
  }, [visibleMessages]);

  const { visibleMessages: messagesWithReactions, toggleReaction } =
      useMessageReactions(
          messagesWithoutPin,
          currentUsername,
          (text) => handleSendMessage(text, [], null),
      );

  const messagesWithRecall = useMemo(() => {
    return applyRecallMessages(messagesWithReactions);
  }, [messagesWithReactions]);

  const messagesWithEdit = useMemo(() => {
    return applyEditMessages(messagesWithRecall);
  }, [messagesWithRecall]);

  const messagesWithSeen = useMemo(() => {
    if (!activeKey || conversation?.type !== 0) {
      return messagesWithEdit;
    }

    const seen =
        seenMessages[`${currentUsername}-${activeKey}`];

    if (!seen) return messagesWithEdit;

    const latestSeen = [...messagesWithEdit]
        .filter((message) =>
            message.name === currentUsername &&
            !message.isRecalled &&
            seen[getSeenMessageId(message)]
        )
        .sort((a, b) =>
            Date.parse(b.createAt) - Date.parse(a.createAt)
        )[0];

    if (!latestSeen) return messagesWithEdit;

    return messagesWithEdit.map((message) =>
        message === latestSeen
            ? { ...message, isSeen: true }
            : message
    );
  }, [
    messagesWithEdit,
    seenMessages,
    activeKey,
    conversation?.type,
    currentUsername,
  ]);

  // Gắn trạng thái ghim vào tin nhắn
  const messagesWithPin = useMemo(() => {
    if (!pinnedMessageId) {
      return messagesWithSeen;
    }

    return messagesWithSeen.map((message) => {
      if (
          message.clientId === pinnedMessageId &&
          canPinMessage(message)
      ) {
        return {
          ...message,
          isPinned: true,
        };
      }

      return message;
    });
  }, [messagesWithSeen, pinnedMessageId]);


  const handleRecallMessage = (message: ChatMessage) => {
    if (!conversation || !activeKey) return false;

    if (message.name !== currentUsername) return false;

    if (message.isRecalled) return false;

    if (message.mes.startsWith("[SYSTEM]")) return false;

    if (parseCallHistory(message.mes)) return false;

    if (!message.clientId && !(Number(message.id) > 0)) {
      return false;
    }

    const exists = messagesWithRecall.some((item) =>
        item.name === currentUsername &&
        !item.isRecalled &&
        (item.clientId ?? String(item.id)) ===
        (message.clientId ?? String(message.id)),
    );

    if (!exists) return false;

    const text = createRecallMessage(message);

    return handleSendMessage(text, [], null);
  };

  // Gim và bỏ gim
  const handlePinMessage = (message: ChatMessage): boolean => {
    if (!conversation || !activeKey) return false;

    if (!message.clientId) return false;

    const original = messagesWithPin.find(
        (item) =>
            item.clientId === message.clientId &&
            item.name === message.name
    );

    if (!original || !canPinMessage(original)) {
      return false;
    }

    const target = original.isPinned
        ? ""
        : message.clientId;

    const text = createPinMessage(target);

    return handleSendMessage(text, [], null);
  };

  // chỉnh sửa tin nhắn
  const handleEditMessage = (
      message: ChatMessage,
      text: string,
  ): boolean => {
    if (!conversation || !activeKey) return false;

    if (message.name !== currentUsername) return false;

    if (!message.clientId) return false;

    const content = text.trim();

    if (!validEditText(content)) return false;

    const original = messagesWithEdit.find(
        (item) =>
            item.clientId === message.clientId &&
            item.name === currentUsername
    );

    if (!original || !canEditText(original)) {
      return false;
    }

    if (original.mes === content) return true;

    const editMessage = createEditMessage(
        message.clientId,
        content
    );

    return handleSendMessage(editMessage, [], null);
  };

  const [roomMembers, setRoomMembers] = useState<Record<string, RoomMember[]>>(
    {},
  );

  const conversationName = conversation?.name;
  const conversationType = conversation?.type;
  const historyEvent =
    conversationType === 1 ? "GET_ROOM_CHAT_MES" : "GET_PEOPLE_CHAT_MES";

  const pendingPage = useRef<{
    event: string;
    key: string;
    page: number;
    name: string;
    cancelled: boolean;
  } | null>(null);

  const [historyErrorState, setHistoryError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const historyError =
    activeKey && historyErrorState?.key === activeKey
      ? historyErrorState.message
      : "";
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    if (!sendError) return;

    const timer = window.setTimeout(() => {
      setSendError("");
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [sendError]);

  const [incomingNotification, setIncomingNotification] =
    useState<IncomingChatNotification | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const loadFirstPage = () => {
      if (!conversationName || !activeKey) return;

      dispatch(setLoading(true));
      pendingPage.current = {
        event: historyEvent,
        page: 1,
        key: activeKey,
        name: conversationName,
        cancelled: false,
      };

      const sent = websocketService.send(historyEvent, {
        name: conversationName,
        page: 1,
      });

      if (!sent) {
        pendingPage.current = null;
        dispatch(setLoading(false));
        setHistoryError({ key: activeKey, message: "Chưa kết nối được với máy chủ." });
      }
    };

    const handleHistoryResponse = (
      res: WsResponsePayload<
        | ChatMessage[]
        | {
            name?: string;
            chatData?: ChatMessage[];
            chatMess?: ChatMessage[];
            user?: RoomMember[];
            userList?: RoomMember[];
          }
      >,
    ) => {
      const request = pendingPage.current;
      if (!request || request.event !== res.event) return;

      const responseName = Array.isArray(res.data) ? undefined : res.data?.name;
      if (responseName && !isSameUser(responseName, request.name)) return;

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
        setHistoryError({ key: request.key, message: "Không tải được lịch sử tin nhắn." });
        return;
      }
      setHistoryError((current) =>
        current?.key === request.key ? null : current,
      );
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

        if (!message) continue;

        if (isSeenMessage(message.mes)) {
          const messageId = parseSeenMessage(message.mes);

          if (
              messageId &&
              message.type === 0 &&
              message.name === request.name &&
              message.to === currentUsername
          ) {
            saveSeenMessage(
                `${currentUsername}-${request.key}`,
                messageId
            );
          }

          continue;
        }

        saveReply(request.key, message);
        history.push(message);
      }
      if (request.page === 1 && request.event === "GET_PEOPLE_CHAT_MES") {
        const lastControl = history
          .filter(
            (message) =>
              message.type === 0 &&
              isSameUser(message.name, request.name) &&
              isSameUser(message.to, currentUsername) &&
              isControlMessage(message.mes),
          )
          .sort(
            (a, b) =>
              Date.parse(b.createAt) - Date.parse(a.createAt) ||
              Number(b.id) - Number(a.id),
          )[0];

        if (lastControl) {
          dispatch(
            setBlockedBy({
              username: request.name,
              blocked: lastControl.mes === BLOCK_CMD,
            }),
          );
        }
      }

      const visibleHistory = history.filter(
          (m) =>
              !isControlMessage(m.mes) &&
              !isCallMessage(m.mes),
      );

      if (request.page === 1) {
        dispatch(
            setMessages({
              key: request.key,
              messages: visibleHistory,
              rawCount: rawMessages.length,
            }),
        );

        // tìm tin nhắn mới nhất cua mỗi conversation
        const lastMessage = applyEditMessages(applyRecallMessages(visibleHistory))
            .filter((message) =>
                !isReactionMessage(message.mes) &&
                !isRecallMessage(message.mes) &&
                !isPinMessage(message.mes)
            )
          .sort(
            (a, b) =>
              (Date.parse(b.createAt) || 0) - (Date.parse(a.createAt) || 0),
          )[0];

        if (lastMessage && conversationName) {
          const history = parseCallHistory(lastMessage.mes);

          const preview = lastMessage.isRecalled
              ? "Tin nhắn đã được thu hồi"
              : history
                  ? getCallHistoryText(
                      history,
                      lastMessage.name === currentUsername,
                  )
                  : lastMessage.mes;

          dispatch(
              syncConversationActivity({
                message: {
                  ...lastMessage,
                  mes: preview,
                },
                currentUsername,
                activeConversationName: activeConversationId,
                fallbackKey: conversationName,
              }),
          );
        }
      } else {
        dispatch(
            prependMessages({
              key: request.key,
              messages: visibleHistory,
              rawCount: rawMessages.length,
            }),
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
    dispatch,
    retryCount,
    currentUsername,
    activeConversationId,
    saveReply,
  ]);

  useEffect(() => {
    if (!currentUsername) return;

    const handleIncomingMessage = (res: WsResponsePayload<unknown>) => {
      if (res.status === "error") {
        console.error("Lỗi SEND_CHAT:", res);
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

      if (isCallMessage(message.mes)) return;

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

      if (
        message.type === 0 &&
        message.to === currentUsername &&
        blockedUsers.some((u) => isSameUser(u, message.name))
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

      if (isSeenMessage(message.mes)) {
        const messageId = parseSeenMessage(message.mes);

        if (
            messageId &&
            message.type === 0 &&
            message.name !== currentUsername &&
            message.to === currentUsername
        ) {
          saveSeenMessage(
              `${currentUsername}-${key}`,
              messageId
          );
        }

        return;
      }

      if (
          isReactionMessage(message.mes) ||
          parseRecallMessage(message.mes) ||
          isEditMessage(message.mes)
      ) {
        dispatch(appendMessage({ key, message }));
        return;
      }

      const callHistory = parseCallHistory(message.mes);

      if (
          callHistory &&
          message.type === 0 &&
          callHistory.caller === message.name &&
          callHistory.receiver === message.to
      ) {
        const isMine = message.name === currentUsername;

        const preview = getCallHistoryText(callHistory, isMine);

        dispatch(appendMessage({ key, message }));

        dispatch(
            syncConversationActivity({
              message: {
                ...message,
                mes: preview,
              },
              currentUsername,
              activeConversationName: activeConversationId,
              fallbackKey: name,
            }),
        );

        if (
            !isMine &&
            !isConversationMutedMock(name) &&
            ["missed", "cancelled", "busy"].includes(callHistory.status)
        ) {
          setIncomingNotification({
            id: callHistory.callId,
            conversationName: name,
            conversationType: message.type,
            senderName: message.name,
            preview,
          });
        }

        return;
      }

      saveReply(key, message);
      
      const isMuted = isConversationMutedMock(name);
      const mentionedMe = isUserMentioned(message.mes, currentUsername,message.type===1,);

      if (message.name !== currentUsername && (!isMuted|| mentionedMe)) {
        const attachmentPreview = message.attachments?.[0];
        const preview =
          message.mes.trim() ||
          (attachmentPreview?.kind === "image"
            ? "Đã gửi hình ảnh"
            : attachmentPreview?.kind === "audio"
              ? "Đã gửi tin nhắn thoại"
            : attachmentPreview
              ? `Đã gửi tài liệu: ${attachmentPreview.name}`
              : "Tin nhắn mới");
        setIncomingNotification({
          id: `${message.id}-${Date.now()}`,
          conversationName: name,
          conversationType: message.type,
          senderName: mentionedMe
              ? `${message.name} (đã nhắc đến bạn)`
              : message.name,
          preview,
        });
      }

      // chatSlice ghép tin server với tin tạm theo clientId và cập nhật ID.
      dispatch(appendMessage({ key, message }));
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
  }, [activeConversationId, blockedUsers, currentUsername, dispatch, saveReply]);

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

      // Tải lại qua luồng có pendingPage để nhận được danh sách mới.
      setRetryCount((count) => count + 1);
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

  const loadOlderMessages = (retry = false) => {
    if (!conversationName || !activeKey) return;

    if (historyError && !retry) return;

    if (page < 1 || !hasMore || pendingPage.current !== null)
      return;

    const nextPage = page + 1;
    setHistoryError(null);

    pendingPage.current = {
      event: historyEvent,
      key: activeKey,
      page: nextPage,
      name: conversationName,
      cancelled: false,
    };
    const sent = websocketService.send(historyEvent, {
      name: conversationName,
      page: nextPage,
    });
    if (!sent) {
      pendingPage.current = null;
      setHistoryError({ key: activeKey, message: "Chưa kết nối được với máy chủ." });
      return;
    }
    dispatch(setLoadingOlder(true));
  };

  const retryHistory = () => {
    setHistoryError(null);
    if (page > 0) {
      loadOlderMessages(true);
    } else {
      setRetryCount((count) => count + 1);
    }
  };

  const handleSelectConversation = (name: string | null) => {
    setHistoryError(null);
    const targetObj = conversations.find((c) => c.name === name) ?? null;
    dispatch(setSelectedConversation(targetObj));
    dispatch(selectConversation(name));
    if (name) dispatch(markConversationRead(name));
  };

  const handleReply = useCallback(
    (message: ChatMessage) => {
      if (!activeKey) return;
      const target: MessageReference = {
        id: message.id,
        name: message.name,
        mes: message.mes,
        ...(message.clientId ? { clientId: message.clientId } : {}),
        ...(message.attachments?.length
          ? { attachments: message.attachments }
          : {}),
      };
      dispatch(setReplyTarget({ key: activeKey, target }));
      persistReplyTarget(activeKey, target);
    },
    [activeKey, dispatch],
  );

  const clearReply = useCallback(() => {
    if (!activeKey) return;
    dispatch(setReplyTarget({ key: activeKey, target: null }));
    persistReplyTarget(activeKey, null);
  }, [activeKey, dispatch]);

  const currentRoomMembers =
    activeKey && conversation?.type === 1 ? roomMembers[activeKey] : undefined;

  const handleSendMessage = (
    text: string,
    attachments: ChatAttachment[] = [],
    selectedReply?: MessageReference | null,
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

    const activeReply =
      selectedReply === undefined ? replyTarget : selectedReply;
    const clientId = crypto.randomUUID();
    const encodedText = encodeEmoji(text);

    const content = JSON.stringify({
      text: encodedText,
      clientId,
      ...(attachments.length ? { attachments } : {}),
      ...(activeReply ? { replyTo: activeReply } : {}),
    });

    const sent = websocketService.send("SEND_CHAT", {
      type: conversation.type === 1 ? "room" : "people",
      to: conversation.name,
      mes: content,
    });
    if (!sent) return false;

    const message: ChatMessage = {
      id: -Date.now(),
      clientId,
      name: currentUsername,
      to: conversation.name,
      mes: text,
      createAt: new Date().toISOString(),
      type: conversation.type,
      ...(attachments.length ? { attachments } : {}),
      ...(activeReply ? { replyTo: activeReply } : {}),
    };

    dispatch(appendMessage({ key: activeKey, message }));

    if (
        isReactionMessage(text) ||
        parseRecallMessage(text) ||
        isEditMessage(text) ||
        isPinMessage(text)
    ) {
      return true;
    }

    requestAnimationFrame(() => {
      const messageArea = document.querySelector(".message-area");

      messageArea?.scrollTo({
        top: messageArea.scrollHeight,
        behavior: "smooth",
      });
    });
    if (activeReply) {
      saveReply(activeKey, message);
      clearReply();
    }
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
  // lưu trạng thái
  const saveSeenMessage = useCallback(
      (key: string, messageId: string) => {
        setSeenMessages((previous) => {
          if (previous[key]?.[messageId]) {
            return previous;
          }

          return {
            ...previous,
            [key]: {
              ...previous[key],
              [messageId]: true,
            },
          };
        });
      },
      []
  );



  const saveCallHistory = useCallback(
      (history: CallHistory) => {
        if (!currentUsername || history.caller !== currentUsername) {
          return false;
        }

        const text = createCallHistory(history);
        const clientId = `call-${history.callId}`;
        const key = `0-${history.receiver}`;

        const content = JSON.stringify({
          text,
          clientId,
        });

        const sent = websocketService.send("SEND_CHAT", {
          type: "people",
          to: history.receiver,
          mes: content,
        });

        if (!sent) {
          setSendError("Không thể lưu lịch sử cuộc gọi.");
          return false;
        }

        const message: ChatMessage = {
          id: -Date.now(),
          clientId,
          name: currentUsername,
          to: history.receiver,
          mes: text,
          createAt: new Date().toISOString(),
          type: 0,
        };

        dispatch(appendMessage({ key, message }));

        dispatch(
            syncConversationActivity({
              message: {
                ...message,
                mes: getCallHistoryText(history, true),
              },
              currentUsername,
              activeConversationName: activeConversationId,
              fallbackKey: history.receiver,
            }),
        );

        return true;
      },
      [currentUsername, activeConversationId, dispatch],
  );

  const dismissIncomingNotification = useCallback(
    () => setIncomingNotification(null),
    [],
  );


  useEffect(() => {
    if (!replyTarget) return;

    const original = messagesWithRecall.find((message) => {
      if (message.name !== replyTarget.name) return false;

      if (replyTarget.clientId) {
        return message.clientId === replyTarget.clientId;
      }

      return String(message.id) === String(replyTarget.id);
    });

    if (original?.isRecalled) {
      clearReply();
    }
  }, [messagesWithRecall, replyTarget, clearReply]);

  return {
    conversations,
    activeConversationId,
    messages: messagesWithPin,
    handlePinMessage,
    handleRecallMessage,
    handleEditMessage,
    toggleReaction,
    isLoading,
    isLoadingOlder,
    currentUsername,
    conversation,
    conversationIndex,
    handleSelectConversation,
    replyTarget,
    handleReply,
    clearReply,
    handleSendMessage,
    loadOlderMessages,
    historyError,
    retryHistory,
    sendError,
    incomingNotification,
    dismissIncomingNotification,
    roomMembers: currentRoomMembers,
    isBlockedByOther,
    saveCallHistory,
  };
};
