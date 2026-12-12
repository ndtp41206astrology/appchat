import type { ChatAttachment, ChatMessage, MessageReference } from "../types/chat.ts";
import {decodeEmoji} from "./emojiMessage.ts";

const parseMessageContent = (mes: string) => {
    if (!mes.trimStart().startsWith("{")) return;

    try {
        const content = JSON.parse(mes);
        const text = content.text ?? content.encodedText;

        if (
            typeof text === "string" &&
            (
                Array.isArray(content.attachments) ||
                content.replyTo ||
                typeof content.clientId === "string"
            )
        ) {
            return { ...content, text };
        }
    } catch {
        return;
    }
};
const normalizeReplyReference = (value: unknown): MessageReference | undefined => {
    if (!value || typeof value !== "object") return undefined;
    const reference = value as Record<string, unknown>;
    const validId = typeof reference.id === "string" || typeof reference.id === "number";
    if (!validId || typeof reference.name !== "string" || typeof reference.mes !== "string") {
        return undefined;
    }
    return {
        id: reference.id as string | number,
        ...(typeof reference.clientId === "string" ? { clientId: reference.clientId } : {}),
        name: reference.name,
        mes: decodeEmoji(
            parseMessageContent(reference.mes)?.text ?? reference.mes
        ),
        ...(Array.isArray(reference.attachments) ? { attachments: reference.attachments as ChatAttachment[] } : {}),
    };
};

const normalizeCreateAt = (rawCreateAt: unknown): string => {
    if (typeof rawCreateAt !== "string" || !rawCreateAt.trim()) {
        return new Date().toISOString();
    }

    const isoLike = rawCreateAt.trim().replace(" ", "T");
    //check xem đã có tt về múi giờ hay chưa, nếu có thì giữ nguyên, k thì gắn Z ở cuối
    if (/(Z|[+-]\d{2}:?\d{2})$/i.test(isoLike)) {
        return isoLike;
    }

    return `${isoLike}Z`;
};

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
    //nếu k có ID thì tự tạo ra UUID tạm thời
    const id =
        (typeof raw.id === "number" && raw.id > 0) ||
        (typeof raw.id === "string" && raw.id !== "0" && raw.id.trim() !== "")
            ? raw.id
            : crypto.randomUUID();

    const createAt = normalizeCreateAt(raw.createAt);

    let mes = typeof raw.mes === "string" ? raw.mes : "";

    let attachments = Array.isArray(raw.attachments)
        ? (raw.attachments as ChatAttachment[])
        : undefined;
    let replyTo = normalizeReplyReference(raw.replyTo);
    let clientId = typeof raw.clientId === "string" ? raw.clientId : undefined;

    const content = parseMessageContent(mes);

    if (content) {
        mes = content.text;

        attachments = Array.isArray(content.attachments)
            ? content.attachments
            : attachments;

        replyTo = normalizeReplyReference(content.replyTo) ?? replyTo;

        if (typeof content.clientId === "string") {
            clientId = content.clientId;
        }
    }
    return {
        id,
        name: raw.name,
        to: raw.to,
        mes: decodeEmoji(mes),
        createAt,
        type,
        attachments,
        ...(clientId ? { clientId } : {}),
        ...(replyTo ? { replyTo } : {}),
    };
};
