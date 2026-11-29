import { useAppDispatch } from "./../../../store/hooks";
import {useEffect, useRef} from "react";
import { websocketService } from "../../../services/websocket/websocket";
import {
  setConversation,
  setIsLoading,
} from "../../../store/slices/contactSlice";
import {useSelector} from "react-redux";
import type { RootState } from "../../../store/ index";

export const useUserList = () => {
  const dispatch = useAppDispatch();

  const currentUsername = useSelector(
      (state: RootState) => state.auth.user?.username,
  );

  const conversations = useSelector(
      (state: RootState) => state.contact.conversations,
  );

  const storageKey = currentUsername
      ? `appchat:unread:${currentUsername}`
      : null;

  const restoredKey = useRef<string | null>(null);

  useEffect(() => {
    if (!storageKey) {
      restoredKey.current = null;
      return;
    }
    const handleUserListResponse = (response: any) => {
      console.log("dữ liệu GET_USER_LIST:", response);
      dispatch(setIsLoading(false));
      if (response.status !== "success" || !Array.isArray(response.data)) return;
      if (response.data.length === 0) return;

      let items: RootState["contact"]["conversations"] = response.data;

      if (storageKey && restoredKey.current !== storageKey) {
        try {
          const saved: Record<string, number> = JSON.parse(
              localStorage.getItem(storageKey) ?? "{}",
          ) ?? {};

          items = items.map((item) => ({
            ...item,
            unreadCount: saved[`${item.type}-${item.name}`] ?? item.unreadCount,
          }));
        } catch {
        }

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
    websocketService.on("SEND_CHAT", handleRefreshUserList);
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
  }, [dispatch,storageKey]);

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
    } catch {
    }
  }, [conversations, storageKey]);
};
