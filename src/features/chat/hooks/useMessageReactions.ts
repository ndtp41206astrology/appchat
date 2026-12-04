import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../store/ index";
import { setMessageMetadata } from "../../../store/slices/chatSlice";
import { persistMessageMetadata } from "../services/mockMessageMetadataStore";
import type { ChatMessage } from "../types/chat";

export const useMessageReactions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const conversations = useSelector((state: RootState) => state.contact.conversations);
  const activeConversationId = useSelector((state: RootState) => state.chat.activeConversationId);
  const messageMetadataByConversation = useSelector((state: RootState) => state.chat.messageMetadataByConversation);
  const currentUsername = useSelector((state: RootState) => state.auth.user?.username || "");
  const [storageError, setStorageError] = useState(false);

  const conversation = conversations.find((item) => item.name === activeConversationId);
  const conversationKey = useMemo(
    () => conversation ? `${conversation.type}-${conversation.name}` : null,
    [conversation],
  );

  const toggleReaction = useCallback((message: ChatMessage, emoji: string) => {
    if (!conversationKey || !currentUsername || !emoji.trim()) return false;

    const messageId = message.clientId ?? String(message.id);
    const savedReactions = messageMetadataByConversation[conversationKey]?.[messageId]?.reactions;
    const existing = (savedReactions ?? message.reactions ?? [])
      .filter((reaction) => typeof reaction?.emoji === "string" && reaction.emoji.trim().length > 0 &&
        Array.isArray(reaction.usernames) && reaction.usernames.every((username) => typeof username === "string"))
      .map((reaction) => ({
        emoji: reaction.emoji,
        usernames: [...new Set(reaction.usernames.map((username) => username.trim()).filter(Boolean))],
      }))
      .filter((reaction) => reaction.usernames.length > 0);
    const alreadySelected = existing.some((reaction) =>
      reaction.emoji === emoji && reaction.usernames.includes(currentUsername),
    );
    const next = existing
      .map((reaction) => ({
        emoji: reaction.emoji,
        usernames: reaction.usernames.filter((username) => username !== currentUsername),
      }))
      .filter((reaction) => reaction.usernames.length > 0);

    if (!alreadySelected) {
      const target = next.find((reaction) => reaction.emoji === emoji);
      if (target) target.usernames.push(currentUsername);
      else next.push({ emoji, usernames: [currentUsername] });
    }

    dispatch(setMessageMetadata({
      key: conversationKey,
      messageId,
      metadata: { reactions: next },
    }));
    const persisted = persistMessageMetadata(conversationKey, messageId, { reactions: next });
    setStorageError(!persisted);
    return true;
  }, [conversationKey, currentUsername, dispatch, messageMetadataByConversation]);

  return { toggleReaction, storageError };
};
