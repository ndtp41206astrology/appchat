import { MessageList } from "../features/chat/components/MessageList";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { Sidebar } from "../features/chat/components/Sidebar.tsx";
import { useUserList } from "../features/chat/hooks/useUserList";
import { ChatInfoSidebar } from "../features/chat/components/ChatInfoSidebar";
import { useChatInfoSidebar } from "../features/chat/hooks/useChatInfoSidebar.ts";
import { useUserOnlineStatus } from "../features/chat/hooks/useUserOnlineStatus.ts";
import { getStatusText } from "../features/chat/utils/statusText.ts";
import { useTranslation } from "react-i18next";
import { IncomingMessageToast } from "../features/chat/components/IncomingMessageToast";

export const ChatPage = () => {
  useUserList();

  const { t } = useTranslation();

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
    roomMembers,
    incomingNotification,
    dismissIncomingNotification,
  } = useChat();

  const memberCount = conversation?.type === 1 ? roomMembers?.length : undefined;

  const { status: presence } = useUserOnlineStatus(
    conversation?.name,
    conversation?.type,
  );

  const {
    isInfoOpen,
    mediaItems,
    fileItems,
    conversationKey,
    isMuted,
    isBlocked,
    blockedUsers,
    blockError,
    searchQuery,
    setSearchQuery,
    toggleInfo,
    closeInfo,
    handleToggleMute,
    handleToggleBlock,
    handleUnblockUser,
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
              roomMembers={roomMembers}
              isInfoOpen={isInfoOpen}
              onToggle={toggleInfo}
              presence={presence}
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
            {sendError && <p role="alert">{sendError.startsWith("chat.") ? t(sendError) : sendError}</p>}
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
          blockedUsers={blockedUsers}
          blockError={blockError}
          onUnblockUser={handleUnblockUser}
          onSearchClick={toggleSearch}
          target={{
            id: conversationKey,
            name: conversation.name,
            type: conversation.type,
            avatarIndex: conversationIndex,
            memberCount,
            statusText: getStatusText(conversation.type, presence, t,memberCount),
            isMuted,
            isBlocked,
            isOnline: conversation.type === 0 && presence === "online",
          }}
        />
      )}
      <IncomingMessageToast
        notification={incomingNotification}
        onDismiss={dismissIncomingNotification}
      />
    </section>
  );
};

export default ChatPage;
