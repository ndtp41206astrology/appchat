import { MessageList } from "../features/chat/components/MessageList";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { Sidebar } from "../features/chat/components/Sidebar.tsx";
import { useUserList } from "../features/chat/hooks/useUserList";

export const ChatPage = () => {
  useUserList();
  const {
    messages,
    isLoading,
    isLoadingOlder,
    currentUsername,
    conversation,
    conversationIndex,
    handleSendMessage,
    loadOlderMessages,
    retryHistory,
    historyError,
  } = useChat();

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
              loadOlderMessages={loadOlderMessages}
              historyError={historyError}
              retryHistory={retryHistory}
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
