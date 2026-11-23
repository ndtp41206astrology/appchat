import { useAppDispatch } from "./../../../store/hooks";
import { useEffect } from "react";
import { websocketService } from "../../../services/websocket/websocket";
import {
  setConversation,
  setIsLoading,
} from "../../../store/slices/contactSlice";

export const useUserList = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleUserListResponse = (response: any) => {
      console.log("dữ liệu GET_USER_LIST:", response);
      dispatch(setIsLoading(false));
      if (response.status === "success" && Array.isArray(response.data)) {
        dispatch(setConversation(response.data));
      }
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
  }, [dispatch]);
};
