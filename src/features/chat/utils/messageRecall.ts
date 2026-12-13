import type { ChatMessage } from "../types/chat";

const RECALL_PREFIX = "__appchat_recall__:";

interface RecallData {
    messageId: string;
}

//  thu hồi tn
export const createRecallMessage = (message: ChatMessage) => {
    const data: RecallData = {
        messageId: message.clientId ?? String(message.id),
    };

    return RECALL_PREFIX + JSON.stringify(data);
};
// kiểm tra lệnh thu hồi
export const isRecallMessage = (text: string) => {
    return text.startsWith(RECALL_PREFIX);
};

// phân tích dữ liệu thu hồi
export const parseRecallMessage = (
    text: string,
): RecallData | null => {
    if (!isRecallMessage(text)) return null;

    try {
        const data = JSON.parse(
            text.slice(RECALL_PREFIX.length),
        );

        if (
            !data ||
            typeof data.messageId !== "string" ||
            !data.messageId.trim()
        ) {
            return null;
        }

        return data;
    } catch {
        return null;
    }
};

// xử lý tin nhắn đã thu hồi
export const applyRecallMessages = (
    messages: ChatMessage[],
): ChatMessage[] => {
    const recalled = new Set<string>();
    const normalMessages: ChatMessage[] = [];

    // Tìm các lệnh thu hồi
    for (const message of messages) {
        const recall = parseRecallMessage(message.mes);

        if (recall) {
            const key = JSON.stringify([
                message.name,
                recall.messageId,
            ]);

            recalled.add(key);
            continue;
        }

        normalMessages.push(message);
    }

    // Cập nhật tin nhắn gốc
    return normalMessages.map((message) => {
        const messageId =
            message.clientId ?? String(message.id);

        const key = JSON.stringify([
            message.name,
            messageId,
        ]);

        if (recalled.has(key)) {
            return {
                ...message,
                mes: "",
                isRecalled: true,
                attachments: undefined,
                reactions: undefined,
                replyTo: undefined,
                forwardedFrom: undefined,
            };
        }

        // Xử lý tin nhắn được trả lời
        if (message.replyTo) {
            const replyId =
                message.replyTo.clientId ??
                String(message.replyTo.id);

            const replyKey = JSON.stringify([
                message.replyTo.name,
                replyId,
            ]);

            if (recalled.has(replyKey)) {
                return {
                    ...message,
                    replyTo: {
                        ...message.replyTo,
                        mes: "",
                        attachments: undefined,
                        isRecalled: true,
                    },
                };
            }
        }

        return message;
    });
};