import type { MessageMetadata, MessageReference } from "../types/chat";

const STORAGE_KEY = "appchat:message-metadata:v1";

export interface PersistedMessageMetadata {
  messagesByConversation: Record<string, Record<string, MessageMetadata>>;
  replyTargetsByConversation: Record<string, MessageReference>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const normalizeReference = (value: unknown): MessageReference | undefined => {
  if (!isRecord(value) || (typeof value.id !== "string" && typeof value.id !== "number") ||
      typeof value.name !== "string" || typeof value.mes !== "string") return undefined;
  return {
    id: value.id,
    ...(typeof value.clientId === "string" ? { clientId: value.clientId } : {}),
    name: value.name,
    mes: value.mes,
    ...(Array.isArray(value.attachments) ? { attachments: value.attachments as MessageReference["attachments"] } : {}),
  };
};

const normalizeMetadata = (value: unknown): MessageMetadata | undefined => {
  if (!isRecord(value)) return undefined;
  const replyTo = normalizeReference(value.replyTo);
  const forwardedFrom: MessageMetadata["forwardedFrom"] = isRecord(value.forwardedFrom) &&
      typeof value.forwardedFrom.senderName === "string" &&
    typeof value.forwardedFrom.conversationName === "string"
    ? {
        senderName: value.forwardedFrom.senderName,
        conversationName: value.forwardedFrom.conversationName,
        ...(typeof value.forwardedFrom.messageId === "number" || typeof value.forwardedFrom.messageId === "string"
          ? { messageId: value.forwardedFrom.messageId }
          : {}),
        ...(value.forwardedFrom.conversationType === 0 || value.forwardedFrom.conversationType === 1
          ? { conversationType: value.forwardedFrom.conversationType }
          : {}),
      }
    : undefined;
  const reactions = Array.isArray(value.reactions)
    ? value.reactions
        .filter((reaction): reaction is { emoji: string; usernames: string[] } =>
          isRecord(reaction) && typeof reaction.emoji === "string" && reaction.emoji.trim().length > 0 &&
          Array.isArray(reaction.usernames) && reaction.usernames.every((username) => typeof username === "string"))
        .map((reaction) => ({
          emoji: reaction.emoji,
          usernames: [...new Set(reaction.usernames.map((username) => username.trim()).filter(Boolean))],
        }))
        .filter((reaction) => reaction.usernames.length > 0)
    : undefined;
  const metadata: MessageMetadata = {
    ...(replyTo ? { replyTo } : {}),
    ...(forwardedFrom ? { forwardedFrom } : {}),
    ...(reactions ? { reactions } : {}),
  };
  return Object.keys(metadata).length ? metadata : undefined;
};

export const readMessageMetadataStore = (): PersistedMessageMetadata => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {
      messagesByConversation: {},
      replyTargetsByConversation: {},
    };
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return { messagesByConversation: {}, replyTargetsByConversation: {} };
    const rawMessages = isRecord(value.messagesByConversation) ? value.messagesByConversation : {};
    const messagesByConversation: PersistedMessageMetadata["messagesByConversation"] = {};
    for (const [conversationKey, rawConversation] of Object.entries(rawMessages)) {
      if (!isRecord(rawConversation)) continue;
      const messages: Record<string, MessageMetadata> = {};
      for (const [messageId, rawMetadata] of Object.entries(rawConversation)) {
        const metadata = normalizeMetadata(rawMetadata);
        if (metadata) messages[messageId] = metadata;
      }
      messagesByConversation[conversationKey] = messages;
    }
    const rawTargets = isRecord(value.replyTargetsByConversation) ? value.replyTargetsByConversation : {};
    const replyTargetsByConversation: PersistedMessageMetadata["replyTargetsByConversation"] = {};
    for (const [conversationKey, rawTarget] of Object.entries(rawTargets)) {
      const target = normalizeReference(rawTarget);
      if (target) replyTargetsByConversation[conversationKey] = target;
    }
    return {
      messagesByConversation,
      replyTargetsByConversation,
    };
  } catch {
    return { messagesByConversation: {}, replyTargetsByConversation: {} };
  }
};

const writeStore = (store: PersistedMessageMetadata) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
};

export const persistReplyTarget = (conversationKey: string, target: MessageReference | null) => {
  const store = readMessageMetadataStore();
  if (target) store.replyTargetsByConversation[conversationKey] = target;
  else delete store.replyTargetsByConversation[conversationKey];
  return writeStore(store);
};

export const persistMessageMetadata = (
  conversationKey: string,
  messageId: string,
  metadata: MessageMetadata,
) => {
  const store = readMessageMetadataStore();
  const messages = store.messagesByConversation[conversationKey] ?? {};
  store.messagesByConversation[conversationKey] = {
    ...messages,
    [messageId]: { ...messages[messageId], ...metadata },
  };
  return writeStore(store);
};
