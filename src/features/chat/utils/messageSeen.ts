import type { ChatMessage } from "../types/chat";

const SEEN_PREFIX = "__appchat_seen__:";

export const createSeenMessage = (messageId: string) => {
    return SEEN_PREFIX + messageId;
};

export const isSeenMessage = (text: string) => {
    return text.startsWith(SEEN_PREFIX);
};

export const parseSeenMessage = (text: string): string | null => {
    if (!isSeenMessage(text)) return null;

    const id = text.slice(SEEN_PREFIX.length).trim();

    return id || null;
};

export const getSeenMessageId = (message: ChatMessage) => {
    return message.clientId || String(message.id);
};