import type { ChatAttachment, ChatMessage } from "../types/chat.ts";

export const normalizeIncomingMessage = (
    value: unknown,
): ChatMessage | null => {
    if (!value || typeof value !== "object") return null;

    const data = value as Record<string, unknown>;
    const raw = (data.message ?? data) as Record<string, unknown>;

    if (
        typeof raw.name !== "string" ||
        typeof raw.to !== "string"
    ) {
        return null;
    }

    let type: 0 | 1;

    if (raw.type === 0 || raw.type === "people") {
        type = 0;
    } else if (raw.type === 1 || raw.type === "room") {
        type = 1;
    } else {
        return null;
    }

    const id =
        (typeof raw.id === "number" && raw.id > 0) ||
        (typeof raw.id === "string" && raw.id !== "0" && raw.id.trim() !== "")
            ? raw.id
            : crypto.randomUUID();

    const createAt =
        typeof raw.createAt === "string"
            ? raw.createAt.replace(" ", "T")
            : new Date().toISOString();

    let mes = typeof raw.mes === "string" ? raw.mes : "";

    let attachments = Array.isArray(raw.attachments)
        ? (raw.attachments as ChatAttachment[])
        : undefined;

    if (mes.trim().startsWith("{")) {
        try {
            const content = JSON.parse(mes);

            if (
                typeof content?.text === "string" &&
                Array.isArray(content?.attachments)
            ) {
                mes = content.text;
                attachments = content.attachments;
            }
        } catch {
        }
    }
    return {
        id,
        name: raw.name,
        to: raw.to,
        mes: mes,
        createAt,
        type,
        attachments,
    };
};