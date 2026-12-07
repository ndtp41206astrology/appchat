import { useCallback, useEffect, useState } from "react";
import { websocketService } from "../../../services/websocket/websocket";
import { useAppDispatch } from "../../../store/hooks";
import { selectConversation } from "../../../store/slices/chatSlice";
import { setSelectedConversation } from "../../../store/slices/contactSlice";

interface UseLeaveRoomOptions {
  roomName?: string;
  isDirectChat?: boolean;
  onSuccess?: (roomName: string) => void;
}
function formatLeaveRoomError(rawMessage?: string): string {
  const normalized = rawMessage?.toLowerCase() ?? "";

  if (normalized.includes("room owner") || normalized.includes("owner")) {
    return "Chủ phòng không thể trực tiếp rời phòng.";
  }

  if (normalized.includes("not a member") || normalized.includes("room not found")) {
    return "Phòng không tồn tại hoặc bạn không còn trong phòng.";
  }

  return rawMessage || "Không thể rời phòng chat.";
}

export function useLeaveRoom({
  roomName,
  isDirectChat = false,
  onSuccess,
}: UseLeaveRoomOptions) {
  const dispatch = useAppDispatch();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setIsConfirmOpen(false);
    setIsLeaving(false);
    setError(null);
  }, []);

  useEffect(() => {
    resetState();
  }, [roomName, resetState]);

  const openConfirm = useCallback(() => {
    setError(null);
    setIsConfirmOpen(true);
  }, []);

  const closeConfirm = useCallback(() => {
    if (isLeaving) return;
    setIsConfirmOpen(false);
    setError(null);
  }, [isLeaving]);

  const confirmLeaveRoom = useCallback(() => {
    if (isLeaving || isDirectChat || !roomName) return;

    setError(null);
    setIsLeaving(true);

    let timeoutId: number | undefined;

    const cleanup = () => {
      websocketService.off("OUT_ROOM", handleOutRoomResponse);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      setIsLeaving(false);
    };

    const handleOutRoomResponse = (response: any) => {
      const payload = response?.data?.event ? response.data : response;
      if (payload?.event !== "OUT_ROOM") return;

      cleanup();

      if (payload?.status === "success") {
        setIsConfirmOpen(false);
        dispatch(selectConversation(""));
        dispatch(setSelectedConversation(null));
        onSuccess?.(roomName);
      } else {
        setError(formatLeaveRoomError(payload?.message));
      }
    };

    websocketService.on("OUT_ROOM", handleOutRoomResponse);

    const sent = websocketService.send("OUT_ROOM", { name: roomName });
    if (!sent) {
      cleanup();
      setError("Không thể kết nối máy chủ WebSocket.");
      return;
    }

    timeoutId = window.setTimeout(() => {
      cleanup();
      setError("Hết thời gian chờ phản hồi từ máy chủ.");
    }, 10000);
  }, [dispatch, isDirectChat, isLeaving, onSuccess, roomName]);

  return {
    isConfirmOpen,
    isLeaving,
    error,
    openConfirm,
    closeConfirm,
    confirmLeaveRoom,
    resetState,
  };
}