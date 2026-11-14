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
    (websocketService.send("GET-USER-LIST"));
    const handleUserListResponse = (response: any) => {
      dispatch(setIsLoading(false));
      const rawData = response.data || response.result || [];
      if (Array.isArray(rawData)) {
        dispatch(setConversation(rawData));
      }
    };
    websocketService.on("GET-USER-LIST", handleUserListResponse);
    return () => {
      websocketService.off("GET-USER-LIST", handleUserListResponse);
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
