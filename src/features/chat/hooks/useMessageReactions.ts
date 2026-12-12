import { useMemo } from "react";
import type { ChatMessage } from "../types/chat";

const PREFIX = "__appchat_reaction__:";

interface ReactionData {
  messageId: string;
  emoji: string | null;
  revision: number;
  eventId: string;
}

export const isReactionMessage = (text: string) => {
  return text.startsWith(PREFIX);
};

const parseReaction = (text: string): ReactionData | null => {
  if (!isReactionMessage(text)) return null;

  try {
    const data = JSON.parse(text.slice(PREFIX.length));

    if (!data || !data.messageId) return null;
    if (typeof data.emoji !== "string" && data.emoji !== null) return null;
    if (!Number.isSafeInteger(data.revision) || data.revision < 1) return null;
    if (typeof data.eventId !== "string") return null;

    return {
      ...data,
      messageId: String(data.messageId),
    };
  } catch {
    return null;
  }
};

export const useMessageReactions = (
  messages: ChatMessage[],
  currentUsername: string,
  onSendMessage: (text: string) => boolean,
) => {
  const { visibleMessages, reactionMap } = useMemo(() => {
    const reactionMap = new Map<string, Map<string, ReactionData>>();

    const normalMessages: ChatMessage[] = [];

    for (const message of messages) {
      const reaction = parseReaction(message.mes);

      if (!reaction) {
        normalMessages.push(message);
        continue;
      }

      const users =
        reactionMap.get(reaction.messageId) ?? new Map<string, ReactionData>();

      const previous = users.get(message.name);

      if (
        !previous ||
        reaction.revision > previous.revision ||
        (reaction.revision === previous.revision &&
          reaction.eventId > previous.eventId)
      ) {
        users.set(message.name, reaction);
      }

      reactionMap.set(reaction.messageId, users);
    }

    const visibleMessages = normalMessages.map((message) => {
      const messageId = message.clientId ?? String(message.id);
      const users = reactionMap.get(messageId);

      const reactions: NonNullable<ChatMessage["reactions"]> = [];

      users?.forEach((reaction, username) => {
        if (!reaction.emoji) return;

        const existing = reactions.find(
          (item) => item.emoji === reaction.emoji,
        );

        if (existing) {
          existing.usernames.push(username);
        } else {
          reactions.push({
            emoji: reaction.emoji,
            usernames: [username],
          });
        }
      });

      return {
        ...message,
        reactions,
      };
    });

    return { visibleMessages, reactionMap };
  }, [messages]);

  const toggleReaction = (message: ChatMessage, emoji: string) => {
    if (!currentUsername || !emoji) return false;

    const messageId = message.clientId ?? String(message.id);

    const previous = reactionMap.get(messageId)?.get(currentUsername);

    const reaction: ReactionData = {
      messageId,
      emoji: previous?.emoji === emoji ? null : emoji,
      revision: (previous?.revision ?? 0) + 1,
      eventId: crypto.randomUUID(),
    };

    return onSendMessage(PREFIX + JSON.stringify(reaction));
  };

  return {
    visibleMessages,
    toggleReaction,
  };
};
