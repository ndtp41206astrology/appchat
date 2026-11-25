import { MessageList } from "../features/chat/components/MessageList";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { Sidebar } from "../features/chat/components/Sidebar.tsx";
import { useUserList } from "../features/chat/hooks/useUserList";
import { ChatInfoSidebar } from "../features/chat/components/ChatInfoSidebar";
import { useChatInfoSidebar } from "../features/chat/hooks/useChatInfoSidebar.ts";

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
    sendError,
  } = useChat();

  const {
    isInfoOpen,
    mediaItems,
    fileItems,
    conversationKey,
    isMuted,
    isBlocked,
    searchQuery,
    setSearchQuery,
    toggleInfo,
    closeInfo,
    handleToggleMute,
    handleToggleBlock,
    toggleSearch,
  } = useChatInfoSidebar({
    messages,
    targetId: conversation?.name,
    name: conversation?.name,
    type: conversation?.type,
  });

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
              isInfoOpen={isInfoOpen}
              onToggle={toggleInfo}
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
              searchQuery={searchQuery}
            />
            {sendError && <p role="alert">{sendError}</p>}
            <MessageComposer onSendMessage={handleSendMessage} />
          </>
        ) : (
          <WelcomeState />
        )}
      </section>

      {conversation && (
        <ChatInfoSidebar
          isOpen={isInfoOpen}
          onClose={closeInfo}
          mediaItems={mediaItems}
          fileItems={fileItems}
          messages={messages}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onToggleMute={handleToggleMute}
          onToggleBlock={handleToggleBlock}
          onSearchClick={toggleSearch}
          target={{
            id: conversationKey,
            name: conversation.name,
            type: conversation.type,
            avatarIndex: conversationIndex,
            statusText:
              conversation.type === 1 ? "3 thành viên" : "Đang hoạt động",
            isMuted,
            isBlocked,
          }}
        />
      )}
    </section>
  );
};

export default ChatPage;