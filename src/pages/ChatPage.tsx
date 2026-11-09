import { MessageList } from "../features/chat/components/MessageList";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { ChatSidebar } from "../features/chat/components/ChatSidebar";

export const ChatPage = () => {
  const {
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
  } = useChat();
  return (
    <section className="chat-workspace" aria-label="Không gian trò chuyện">
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        currentUsername={currentUsername}
        onSelectConversation={handleSelectConversation}
      />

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
