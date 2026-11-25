import { MessageList } from "../features/chat/components/MessageList";
import { useEffect, useMemo, useState } from "react";
import { useChat } from "../features/chat/hooks/useChat";
import { ChatHeader } from "../features/chat/components/ChatHeader";
import { MessageComposer } from "../features/chat/components/MessageComposer";
import { WelcomeState } from "../features/chat/components/WelcomeState";
import { Sidebar } from "../features/chat/components/Sidebar.tsx";
import { useUserList } from "../features/chat/hooks/useUserList";
import { MessageSearch } from "../features/chat/components/MessageSearch";

export const ChatPage = () => {
  useUserList();
  const [searchQuery, setSearchQuery] = useState("");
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

  useEffect(() => {
    setSearchQuery("");
  }, [conversation?.name]);

  const searchResultCount = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return 0;
    return messages.filter((message) =>
      message.mes.toLocaleLowerCase().includes(query),
    ).length;
  }, [messages, searchQuery]);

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
            <MessageSearch
              query={searchQuery}
              resultCount={searchResultCount}
              onQueryChange={setSearchQuery}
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
    </section>
  );
};

export default ChatPage;
