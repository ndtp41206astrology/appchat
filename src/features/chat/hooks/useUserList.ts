import { useAppDispatch } from "./../../../store/hooks";
import { useEffect, useRef } from "react";
import { websocketService } from "../../../services/websocket/websocket";
import {
  setConversation,
  setIsLoading,
  syncConversationActivity,
} from "../../../store/slices/contactSlice";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/ index";
import { normalizeIncomingMessage } from "../utils/normalizeIncomingMessage.ts";
import { isControlMessage } from "../utils/blockControl.ts";
import type { ChatMessage } from "../types/chat.ts";
import { isReactionMessage } from "./useMessageReactions.ts";
import {isCallMessage} from "../utils/callSignal.ts";
import {getCallHistoryText, parseCallHistory} from "../utils/callHistory.ts";

export const useUserList = () => {
  const dispatch = useAppDispatch();

  const currentUsername = useSelector(
    (state: RootState) => state.auth.user?.username,
  );

  const conversations = useSelector(
    (state: RootState) => state.contact.conversations,
  );

  const activeConversationId = useSelector(
    (state: RootState) => state.chat.activeConversationId,
  );

  const storageKey = currentUsername
    ? `appchat:unread:${currentUsername}`
    : null;

  const lastMessageStorageKey = currentUsername
    ? `appchat:lastMessage:${currentUsername}`
    : null;

  const restoredKey = useRef<string | null>(null);
  const prefetchedKeys = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!storageKey) {
      restoredKey.current = null;
      prefetchedKeys.current.clear();
      return;
    }

    const handleUserListResponse = (response: any) => {
      console.log("dữ liệu GET_USER_LIST:", response);
      dispatch(setIsLoading(false));
      if (response.status !== "success" || !Array.isArray(response.data))
        return;
      if (response.data.length === 0) return;

      let items: RootState["contact"]["conversations"] = response.data;

      let savedUnread: Record<string, number> = {};
      let savedLastMessages: Record<string, string> = {};

      const shouldRestoreUnread =
        storageKey && restoredKey.current !== storageKey;

      if (shouldRestoreUnread) {
        try {
          savedUnread =
            JSON.parse(localStorage.getItem(storageKey) ?? "{}") ?? {};
        } catch {
          savedUnread = {};
        }
      }

      if (lastMessageStorageKey) {
        try {
          savedLastMessages =
            JSON.parse(localStorage.getItem(lastMessageStorageKey) ?? "{}") ??
            {};
        } catch {
          savedLastMessages = {};
        }
      }

      items = items.map((item) => {
        const key = `${item.type}-${item.name}`;
        return {
          ...item,
          unreadCount: shouldRestoreUnread
            ? (savedUnread[key] ?? item.unreadCount)
            : item.unreadCount,
          lastMessage:
            item.lastMessage?.includes("__appchat_reaction__:") ||
            item.lastMessage?.startsWith("__appchat_call__:")
                ? savedLastMessages[key]
                : item.lastMessage || savedLastMessages[key] || undefined,
        };
      });

      if (shouldRestoreUnread) {
        restoredKey.current = storageKey;
      }

      dispatch(setConversation(items));
    };

    //tự động gọi lại API khi có sự thay đổi
    const handleRefreshUserList = (response: { status: string }) => {
      if (response.status === "success") {
        websocketService.send("GET_USER_LIST");
      }
    };

    websocketService.on("LOGIN", handleRefreshUserList);
    websocketService.on("RE_LOGIN", handleRefreshUserList);
    websocketService.on("GET_USER_LIST", handleUserListResponse);
    websocketService.on("CREATE_ROOM", handleRefreshUserList);
    websocketService.on("JOIN_ROOM", handleRefreshUserList);

    const handleChatRefresh = (response: {
      status: string;
      data?: unknown;
    }) => {
      const message = normalizeIncomingMessage(response.data);

      if (message && isCallMessage(message.mes)) return;

      handleRefreshUserList(response);
    };
    websocketService.on("SEND_CHAT", handleChatRefresh);

    const sent = websocketService.send("GET_USER_LIST");
    dispatch(setIsLoading(sent));

    return () => {
      websocketService.off("LOGIN", handleRefreshUserList);
      websocketService.off("RE_LOGIN", handleRefreshUserList);
      websocketService.off("GET_USER_LIST", handleUserListResponse);
      websocketService.off("CREATE_ROOM", handleRefreshUserList);
      websocketService.off("JOIN_ROOM", handleRefreshUserList);
      websocketService.off("SEND_CHAT", handleRefreshUserList);
    };
  }, [dispatch, storageKey, lastMessageStorageKey]);

  useEffect(() => {
    if (!currentUsername || conversations.length === 0) return;

    const queue = conversations.filter((item) => {
      const key = `${item.type}-${item.name}`;
      return (
        !item.lastMessage &&
        item.name !== activeConversationId &&
        !prefetchedKeys.current.has(key)
      );
    });

    if (queue.length === 0) return;

    let cancelled = false;
    let currentInFlight: {
      name: string;
      type: number;
      event: "GET_PEOPLE_CHAT_MES" | "GET_ROOM_CHAT_MES";
      timeoutId: number;
    } | null = null;
    let nextStepTimer: number | null = null;

    const sendNext = () => {
      if (cancelled || currentInFlight) return;
      const nextItem = queue.shift();
      if (!nextItem) return;

      const key = `${nextItem.type}-${nextItem.name}`;
      prefetchedKeys.current.add(key);

      const event =
        nextItem.type === 1 ? "GET_ROOM_CHAT_MES" : "GET_PEOPLE_CHAT_MES";

      const timeoutId = window.setTimeout(() => {
        if (currentInFlight?.name === nextItem.name) {
          currentInFlight = null;
          nextStepTimer = window.setTimeout(sendNext, 150);
        }
      }, 1500);

      currentInFlight = {
        name: nextItem.name,
        type: nextItem.type,
        event,
        timeoutId,
      };

      websocketService.send(event, { name: nextItem.name, page: 1 });
    };

    const handlePrefetchHistory = (
      res: {
        status?: string;
        data?:
          | ChatMessage[]
          | { chatData?: ChatMessage[]; chatMess?: ChatMessage[] };
      },
      eventName: "GET_PEOPLE_CHAT_MES" | "GET_ROOM_CHAT_MES",
    ) => {
      if (
        cancelled ||
        !currentInFlight ||
        currentInFlight.event !== eventName
      ) {
        return;
      }
      const resName = !Array.isArray(res.data)
        ? (res.data as { name?: string })?.name
        : undefined;
      if (
        resName &&
        resName.toLowerCase() !== currentInFlight.name.toLowerCase()
      )
        return;

      const activeTarget = currentInFlight;
      window.clearTimeout(activeTarget.timeoutId);
      currentInFlight = null;

      if (res.status === "success") {
        const rawMessages = Array.isArray(res.data)
          ? res.data
          : (res.data?.chatData ?? res.data?.chatMess);

        if (Array.isArray(rawMessages)) {
          const visibleHistory = rawMessages
            .map((m) => normalizeIncomingMessage(m))
            .filter(
                (m): m is ChatMessage =>
                    m !== null &&
                    !isControlMessage(m.mes) &&
                    !isReactionMessage(m.mes) &&
                    !isCallMessage(m.mes),
            );

          if (visibleHistory.length > 0) {
            const latestMessage = [...visibleHistory].sort(
              (a, b) =>
                (new Date(b.createAt || 0).getTime() || 0) -
                (new Date(a.createAt || 0).getTime() || 0),
            )[0];

            if (latestMessage) {
              const callHistory = parseCallHistory(latestMessage.mes);

              const preview = callHistory
                  ? getCallHistoryText(
                      callHistory,
                      latestMessage.name === currentUsername,
                  )
                  : latestMessage.mes;
              dispatch(
                syncConversationActivity({
                  message: {
                    ...latestMessage,
                    mes: preview,
                  },
                  currentUsername,
                  activeConversationName: activeConversationId,
                  fallbackKey: activeTarget.name,
                  silent: true, //prefetch ngầm để lấy tn mới nhất mà vẫn giữ nguyên count unread
                }),
              );
            }
          }
        }
      }

      nextStepTimer = window.setTimeout(sendNext, 150);
    };

    const onPeople = (res: any) =>
      handlePrefetchHistory(res, "GET_PEOPLE_CHAT_MES");
    const onRoom = (res: any) =>
      handlePrefetchHistory(res, "GET_ROOM_CHAT_MES");

    websocketService.on("GET_PEOPLE_CHAT_MES", onPeople);
    websocketService.on("GET_ROOM_CHAT_MES", onRoom);

    nextStepTimer = window.setTimeout(sendNext, 200);

    return () => {
      cancelled = true;
      if (currentInFlight) {
        window.clearTimeout(currentInFlight.timeoutId);
      }
      if (nextStepTimer) {
        window.clearTimeout(nextStepTimer);
      }
      websocketService.off("GET_PEOPLE_CHAT_MES", onPeople);
      websocketService.off("GET_ROOM_CHAT_MES", onRoom);
    };
  }, [conversations, currentUsername, activeConversationId, dispatch]);

  useEffect(() => {
    if (!storageKey || restoredKey.current !== storageKey) return;
    if (conversations.length === 0) return;

    const counts = Object.fromEntries(
      conversations.map((item) => [
        `${item.type}-${item.name}`,
        item.unreadCount ?? 0,
      ]),
    );

    try {
      localStorage.setItem(storageKey, JSON.stringify(counts));
    } catch {}
  }, [conversations, storageKey]);

  useEffect(() => {
    if (!lastMessageStorageKey || conversations.length === 0) return;

    const previews = Object.fromEntries(
      conversations
        .filter((item) => Boolean(item.lastMessage))
        .map((item) => [`${item.type}-${item.name}`, item.lastMessage]),
    );

    try {
      localStorage.setItem(lastMessageStorageKey, JSON.stringify(previews));
    } catch {}
  }, [conversations, lastMessageStorageKey]);
};
