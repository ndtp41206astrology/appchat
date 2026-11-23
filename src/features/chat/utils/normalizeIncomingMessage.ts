import type {ChatAttachment, ChatMessage} from "../types/chat.ts";
export const normalizeIncomingMessage = (
    value: unknown,
    fallbackType: 0 | 1,
): ChatMessage | null => {
    if (!value || typeof value !== "object") return null;
    const wrapper = value as Record<string, unknown>;
    const raw = (wrapper.message && typeof wrapper.message === "object"
        ? wrapper.message
        : wrapper) as Record<string, unknown>;
    if (
        (typeof raw.id !== "string" && typeof raw.id !== "number") ||
        typeof raw.name !== "string" ||
        typeof raw.to !== "string" ||
        typeof raw.createAt !== "string"
    ) {
        return null;
    }

    const rawType = raw.type;
    const type: 0 | 1 = rawType === 0 || rawType === 1
        ? rawType
        : rawType === "room" ? 1 : rawType === "people" ? 0 : fallbackType;
    const attachments = Array.isArray(raw.attachments)
        ? raw.attachments.flatMap((item): ChatAttachment[] => {
            if (!item || typeof item !== "object") return [];
            const attachment = item as Record<string, unknown>;
            if (
                (attachment.kind !== "image" && attachment.kind !== "document") ||
                typeof attachment.url !== "string" ||
                typeof attachment.name !== "string"
            ) return [];
            return [{
                kind: attachment.kind,
                url: attachment.url,
                name: attachment.name,
                format: typeof attachment.format === "string" ? attachment.format : "",
                mimeType: typeof attachment.mimeType === "string" ? attachment.mimeType : undefined,
                size: typeof attachment.size === "number" ? attachment.size : undefined,
            }];
        })
        : undefined;

    return {
        id: raw.id,
        name: raw.name,
        to: raw.to,
        mes: typeof raw.mes === "string" ? raw.mes : "",
        createAt: raw.createAt.replace(" ", "T"),
        type,
        ...(attachments?.length ? { attachments } : {}),
    };
};