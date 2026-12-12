import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../store/ index";
import { appendMessage } from "../../../store/slices/chatSlice";
import { syncConversationActivity } from "../../../store/slices/contactSlice";
import type { ChatMessage, Conversation } from "../types/chat";

const conversationKey = (conversation: Conversation) =>
  `${conversation.type}-${conversation.name}`;

export const useMessageForwarding = () => {
  const dispatch = useDispatch<AppDispatch>();
  const conversations = useSelector((state: RootState) => state.contact.conversations);
  const blockedUsers = useSelector((state: RootState) => state.contact.blockedUsers);
  const activeConversationId = useSelector((state: RootState) => state.chat.activeConversationId);
  const currentUsername = useSelector((state: RootState) => state.auth.user?.username || "");
  const [messageToForward, setMessageToForward] = useState<ChatMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedConversationKeys, setSelectedConversationKeys] = useState<string[]>([]);
  const [toast, setToast] = useState<{ type: "success" | "error"; count?: number } | null>(null);

  const sourceConversation = conversations.find((item) => item.name === activeConversationId) ?? null;
  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return conversations.filter((item) => {
      const blocked = item.type === 0 && blockedUsers.some((username) =>
        username.localeCompare(item.name, undefined, { sensitivity: "accent" }) === 0,
      );
      return !blocked && (!query || item.name.toLocaleLowerCase().includes(query));
    });
  }, [blockedUsers, conversations, searchQuery]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openForward = useCallback((message: ChatMessage) => {
    setMessageToForward(message);
    setSearchQuery("");
    setSelectedConversationKeys([]);
    setToast(null);
  }, []);

  const closeForward = useCallback(() => {
    setMessageToForward(null);
    setSelectedConversationKeys([]);
    setSearchQuery("");
  }, []);

  const toggleRecipient = useCallback((conversation: Conversation) => {
    const key = conversationKey(conversation);
    setSelectedConversationKeys((current) => current.includes(key)
      ? current.filter((item) => item !== key)
      : [...current, key]);
  }, []);

  const confirmForward = useCallback(() => {
    const hasValidId = Boolean(messageToForward &&
      (typeof messageToForward.id === "string" || typeof messageToForward.id === "number"));
    if (!messageToForward || !hasValidId || !messageToForward.name.trim() || !sourceConversation ||
        (!messageToForward.mes.trim() && !messageToForward.attachments?.length)) {
      setToast({ type: "error" });
      return false;
    }
    if (selectedConversationKeys.length === 0) {
      setToast({ type: "error" });
      return false;
    }

    const recipients = conversations.filter((item) => selectedConversationKeys.includes(conversationKey(item)) &&
      !(item.type === 0 && blockedUsers.some((username) => username.localeCompare(item.name, undefined, { sensitivity: "accent" }) === 0)));
    if (recipients.length !== selectedConversationKeys.length) {
      setToast({ type: "error" });
      return false;
    }

    const forwardedFrom = messageToForward.forwardedFrom ?? {
      messageId: messageToForward.id,
      senderName: messageToForward.name,
      conversationName: sourceConversation.name,
      conversationType: sourceConversation.type,
    };
    const createdAt = new Date().toISOString();
    for (const recipient of recipients) {
      const forwardedMessage: ChatMessage = {
        id: crypto.randomUUID(),
        name: currentUsername,
        to: recipient.name,
        mes: messageToForward.mes,
        createAt: createdAt,
        type: recipient.type,
        ...(messageToForward.attachments?.length
          ? { attachments: messageToForward.attachments.map((attachment) => ({ ...attachment })) }
          : {}),
        forwardedFrom,
      };
      const key = `${recipient.type}-${recipient.name}`;
      dispatch(appendMessage({ key, message: forwardedMessage }));
      dispatch(syncConversationActivity({
        message: forwardedMessage,
        currentUsername,
        activeConversationName: activeConversationId,
        fallbackKey: recipient.name,
      }));
    }

    setToast({ type: "success", count: recipients.length });
    closeForward();
    return true;
  }, [activeConversationId, blockedUsers, closeForward, conversations, currentUsername, dispatch, messageToForward, selectedConversationKeys, sourceConversation]);

  return {
    messageToForward,
    filteredConversations,
    searchQuery,
    setSearchQuery,
    selectedConversationKeys,
    toggleRecipient,
    openForward,
    closeForward,
    confirmForward,
    toast,
    dismissToast: () => setToast(null),
  };
};
