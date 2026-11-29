const STORAGE_KEY = "appchat:muted-conversations:v1";

const readMutedIds = (): string[] => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0))]
      : [];
  } catch {
    return [];
  }
};

export const getMutedConversationIdsMock = async (): Promise<string[]> =>
  readMutedIds();

export const isConversationMutedMock = (conversationId: string): boolean =>
  readMutedIds().includes(conversationId);

export const setConversationMutedMock = async (
  conversationId: string,
  isMuted: boolean,
): Promise<string[]> => {
  const normalizedId = conversationId.trim();
  if (!normalizedId) throw new Error("conversation_id_required");

  const current = new Set(readMutedIds());
  if (isMuted) current.add(normalizedId);
  else current.delete(normalizedId);

  const next = [...current];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    throw new Error("mute_storage_unavailable");
  }
  return next;
};
