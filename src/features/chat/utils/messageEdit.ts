import type { ChatMessage } from "../types/chat";

const EDIT_PREFIX = "__appchat_edit__:";

export const isEditMessage = (text: string) => {
    return text.startsWith(EDIT_PREFIX);
};

export const validEditText = (text: string) => {
    const value = text.trim();

    return (
        !!value &&
        !/^(?:__appchat_|\[SYSTEM\]|\[STICKER\])/i.test(value)
    );
};

export const canEditText = (message: ChatMessage) => {
    return (
        !!message.clientId &&
        !message.isRecalled &&
        !message.attachments?.length &&
        validEditText(message.mes)
    );
};

export const createEditMessage = (
    target: string,
    text: string,
) => {
    return EDIT_PREFIX + JSON.stringify({
        target,
        text: text.trim(),
        at: Date.now(),
    });
};

export const applyEditMessages = (
    messages: ChatMessage[],
): ChatMessage[] => {
    const edits = new Map<
        string,
        { text: string; at: number }
    >();

    const getKey = (name: string, id: string) =>
        JSON.stringify([name, id]);

    const visibleMessages = messages.filter((message) => {
        if (!isEditMessage(message.mes)) return true;

        try {
            const { target, text, at } = JSON.parse(
                message.mes.slice(EDIT_PREFIX.length)
            );

            if (
                typeof target !== "string" ||
                typeof text !== "string" ||
                !validEditText(text) ||
                !Number.isSafeInteger(at)
            ) {
                return false;
            }

            const key = getKey(message.name, target);
            const previous = edits.get(key);

            if (at > (previous?.at ?? 0)) {
                edits.set(key, { text, at });
            }
        } catch {
            return false;
        }

        return false;
    });

    return visibleMessages.map((message) => {
        if (!message.clientId || !canEditText(message)) {
            return message;
        }

        const key = getKey(message.name, message.clientId);
        const edit = edits.get(key);

        if (!edit) return message;

        return {
            ...message,
            mes: edit.text,
            isEdited: true,
        };
    });
};