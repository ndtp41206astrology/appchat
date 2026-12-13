import type { ChatMessage } from "../types/chat";
import { isCallHistory } from "./callHistory";
import { isStickerMessage } from "./stickerMessage";

const PIN_PREFIX = "__appchat_pin__:";

// Nhận diện tín hiệu ghim
export const isPinMessage = (text: string) => {
    return text.startsWith(PIN_PREFIX);
};

// Tạo tín hiệu gửi qua WebSocket
export const createPinMessage = (target: string) => {
    return PIN_PREFIX + JSON.stringify({
        target,
        at: Date.now(),
    });
};

// Kiểm tra tin nhắn có được phép ghim
export const canPinMessage = (message: ChatMessage) => {
    return (
        !!message.clientId &&
        !message.isRecalled &&
        !message.mes.startsWith("[SYSTEM]") &&
        !message.mes.startsWith("__appchat_") &&
        !isCallHistory(message.mes) &&
        !isStickerMessage(message.mes) &&
        (!!message.mes.trim() || !!message.attachments?.length)
    );
};

// Tách tín hiệu ngầm và tìm tin được ghim mới nhất
export const splitPinMessages = (rows: ChatMessage[]) => {
    let latest = 0;
    let target = "";

    const messages = rows.filter((message) => {
        if (!isPinMessage(message.mes)) return true;

        try {
            const data = JSON.parse(
                message.mes.slice(PIN_PREFIX.length)
            );

            if (
                typeof data.target === "string" &&
                Number.isSafeInteger(data.at) &&
                data.at > latest
            ) {
                latest = data.at;
                target = data.target;
            }
        } catch {
            return false;
        }

        return false;
    });

    return { messages, target };
};