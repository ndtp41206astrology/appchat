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
import { ForwardMessageModal } from "../features/chat/components/ForwardMessageModal";
import { useMessageForwarding } from "../features/chat/hooks/useMessageForwarding";
import {VideoCallModal} from "../features/chat/components/VideoCallModal.tsx";
import {useVideoCall} from "../features/chat/hooks/useVideoCall.ts";
import {IncomingCall} from "../features/chat/components/IncomingCall.tsx";
import { useAppSelector } from "../store/hooks.ts";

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
    handleSelectConversation,
    replyTarget,
    handleReply,
    clearReply,
    handleSendMessage,
    loadOlderMessages,
    retryHistory,
    historyError,
    sendError,
    roomMembers,
    incomingNotification,
    dismissIncomingNotification,
    toggleReaction,
    isBlockedByOther,
    saveCallHistory
  } = useChat();
  const customNames = useAppSelector((state) => state.contact.customNames);
  const rawCustomName = conversation?.name
    ? customNames?.[conversation.name]
    : undefined;
  const displayName =
    typeof rawCustomName === "string" && rawCustomName.trim().length > 0
      ? rawCustomName.trim()
      : conversation?.name ?? "";
  const {
    localStream,
    remoteStream,
    callStatus,
    callUsername,
    callError,
    mediaError,
    isOpening,
    isMicOn,
    isCameraOn,
    isSpeakerOn,
    isRemoteCameraOn,
    duration,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMic,
    toggleCamera,
    toggleSpeaker,
  } = useVideoCall(saveCallHistory);

  const memberCount =
    conversation?.type === 1 ? roomMembers?.length : undefined;

  const { status: presence } = useUserOnlineStatus(
    conversation?.name,
    conversation?.type,
  );

  const {
    messageToForward,
    filteredConversations: forwardConversations,
    searchQuery: forwardSearchQuery,
    setSearchQuery: setForwardSearchQuery,
    selectedConversationKeys,
    toggleRecipient,
    openForward,
    closeForward,
    confirmForward,
    toast: forwardToast,
    dismissToast: dismissForwardToast,
  } = useMessageForwarding();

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
    <section
      className="chat-workspace relative flex h-dvh min-h-0 w-full overflow-hidden bg-[var(--bg)] text-[var(--text)]"
      aria-label="Không gian trò chuyện"
    >
      <Sidebar />

      <section
        className={`${conversation ? "flex" : "hidden md:flex"} chat-panel min-w-0 flex-1 flex-col bg-[var(--card-bg)]`}
      >
        {conversation ? (
          <>
            <ChatHeader
                name={displayName}
                type={conversation.type}
                avatarIndex={conversationIndex}
                roomMembers={roomMembers}
                isInfoOpen={isInfoOpen}
                onToggle={toggleInfo}
                onBack={() => handleSelectConversation(null)}
                presence={presence}
                onVideoCall={() => startCall(conversation.name)}
                isOpeningCamera={isOpening || callStatus !== "idle"}
            />
            {(callError || mediaError) && (
                <p
                    role="alert"
                    className="px-4 py-2 text-center text-sm text-red-500"
                >
                  {callError || mediaError}
                </p>
            )}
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
              onReply={handleReply}
              onForward={openForward}
              onToggleReaction={toggleReaction}
              onCallBack={
                conversation.type === 0
                    ? () => startCall(conversation.name)
                    : undefined
              }
            />
            {sendError && (
              <p role="alert">
                {sendError.startsWith("chat.") ? t(sendError) : sendError}
              </p>
            )}
            <MessageComposer
              key={`${conversation.type}-${conversation.name}`}
              onSendMessage={handleSendMessage}
              replyTarget={replyTarget}
              onCancelReply={clearReply}
              roomMembers={conversation.type === 1 ? roomMembers:undefined}
              currentUsername={currentUsername}
              isBlockedByMe = {conversation.type===0 && isBlocked}
              isBlockedByOther= {isBlockedByOther}
              onUnblock = {() => handleUnblockUser(conversation.name)}
            />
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
            members: conversation.type === 1 ? roomMembers: undefined,
            statusText: getStatusText(
              conversation.type,
              presence,
              t,
              memberCount,
            ),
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
      <ForwardMessageModal
        message={messageToForward}
        conversations={forwardConversations}
        searchQuery={forwardSearchQuery}
        selectedKeys={selectedConversationKeys}
        onSearchChange={setForwardSearchQuery}
        onToggleRecipient={toggleRecipient}
        onConfirm={confirmForward}
        onClose={closeForward}
      />
      {forwardToast && (
        <div
          role={forwardToast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-4 left-1/2 z-[90] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${forwardToast.type === "success" ? "border-emerald-500/30 bg-[var(--card-bg)] text-[var(--text-h)]" : "border-rose-500/30 bg-[var(--card-bg)] text-[var(--danger)]"}`}
        >
          <span>
            {t(
              forwardToast.type === "success"
                ? "chat.forward_success"
                : "chat.forward_failed",
              { count: forwardToast.count ?? 0 },
            )}
          </span>
          <button
            type="button"
            onClick={dismissForwardToast}
            aria-label={t("chat.dismiss_notification")}
            className="rounded-md p-1 text-[var(--text-subtle)] hover:bg-[var(--surface-muted)]"
          >
            ×
          </button>
        </div>
      )}
      {callStatus === "incoming" && (
          <IncomingCall
              username={callUsername}
              onAccept={acceptCall}
              onReject={rejectCall}
              isOpening={isOpening}
          />
      )}

      {localStream &&
          callStatus !== "incoming" &&
          callStatus !== "idle" && (
              <VideoCallModal
                  localStream={localStream}
                  remoteStream={remoteStream}
                  username={callUsername}
                  currentUsername={currentUsername}
                  callStatus={callStatus}
                  duration={duration}

                  isMicOn={isMicOn}
                  isCameraOn={isCameraOn}
                  isSpeakerOn={isSpeakerOn}
                  isRemoteCameraOn={isRemoteCameraOn}

                  onToggleMic={toggleMic}
                  onToggleCamera={toggleCamera}
                  onToggleSpeaker={toggleSpeaker}
                  onEndCall={endCall}
              />
          )}
    </section>
  );
};

export default ChatPage;
