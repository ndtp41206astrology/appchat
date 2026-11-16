import { MessageList } from "../features/chat/components/MessageList";
import { useEffect } from "react";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import {websocketService} from "../services/websocket/websocket.ts";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { useAppDispatch as useDispatch } from "../store/hooks.ts";
import {Sidebar} from "../features/chat/components/Sidebar.tsx";
import { setConversation, setIsLoading } from "../store/slices/contactSlice.ts";

export const ChatPage = () => {
  const dispatch = useDispatch();
  const {
    messages,
    isLoading,
    isLoadingOlder,
    currentUsername,
    conversation,
    conversationIndex,
    handleSendMessage,
  } = useChat();

  useEffect(() => {dispatch(setIsLoading(true));
    (websocketService.send("GET_USER_LIST")); // lần đầu đăng nhập vào thì có những danh sách hội thoại như vậy
    const handleUserListResponse = (response: any) => {
      console.log ("dữ liệu GET_USER_LIST:",response);
      dispatch(setIsLoading(false));
      if (response.status === "success" && Array.isArray(response.data)) {
        dispatch(setConversation(response.data));
      } else if(Array.isArray(response)){
        dispatch(setConversation(response));
      } else {
        dispatch(setConversation([]));
      }
    };
    //tự động gọi lại API khi có sự thay đổi
    const handleRefreshUserList = (response: any) => {
      if (response.status === "success" ) {    
        websocketService.send("GET_USER_LIST");
      }
    };
    websocketService.on("LOGIN",handleRefreshUserList);
    websocketService.on("RE_LOGIN",handleRefreshUserList);
    websocketService.on("GET_USER_LIST", handleUserListResponse);
    websocketService.on("CREATE_ROOM", handleRefreshUserList);
    websocketService.on("JOIN_ROOM", handleRefreshUserList);
    websocketService.on("SEND_CHAT", handleRefreshUserList);
    return () => {
      websocketService.off("LOGIN",handleRefreshUserList);
      websocketService.off("RE_LOGIN",handleRefreshUserList)
      websocketService.off("GET_USER_LIST", handleUserListResponse);
      websocketService.off("CREATE_ROOM", handleRefreshUserList);
      websocketService.off("JOIN_ROOM", handleRefreshUserList);
      websocketService.off("SEND_CHAT", handleRefreshUserList);
    };
  }, [dispatch]);
  return (
    <section className="chat-workspace" aria-label="Không gian trò chuyện">
      <Sidebar />

      <section className="chat-panel">
        {conversation ? (
          <>
            <ChatHeader
              name={conversation.name}
              type={conversation.type}
              avatarIndex={conversationIndex}
            />
            <MessageList
              conversationId={conversation.name}
              messages={messages}
              isLoading={isLoading}
              isLoadingOlder={isLoadingOlder}
              currentUsername={currentUsername}
              conversationType={conversation.type}
            />
            <MessageComposer onSendMessage={handleSendMessage} />
          </>
        ) : (
          <WelcomeState />
        )}
      </section>
    </section>
  );
};

export default ChatPage;
