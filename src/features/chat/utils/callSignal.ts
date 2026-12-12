import { websocketService } from "../../../services/websocket/websocket";
import type {CallAction, CallPayload, CallSignal} from "../types/call";

const CALL_PREFIX = "__appchat_call__:";

const PART_PREFIX = CALL_PREFIX + "part:";
const SIZE = 600;

export const isCallMessage = (text: string) => {
    return text.startsWith(CALL_PREFIX);
};


// chia nhỏ dữ liệu
const sendParts = (
    text: string,
    send: (message: string) => boolean,
) => {
    const encoded = encodeURIComponent(text);

    const total = Math.ceil(encoded.length / SIZE);

    if (total > 128) return false;

    const id = crypto.randomUUID();

    for (let i = 0; i < total; i++) {
        const chunk = encoded.slice(
            i * SIZE,
            (i + 1) * SIZE,
        );

        const part = {
            id,
            i,
            total,
            chunk,
        };

        const sent = send(
            PART_PREFIX + JSON.stringify(part),
        );

        if (!sent) return false;

        console.log(`📤 Gửi phần ${i + 1}/${total}`);
    }

    return true;
};

// ghép dữ liệu
export const readParts = (
    text: string,
    parts: Map<string, string[]>,
): string | null => {
    if (!text.startsWith(PART_PREFIX)) return text;

    try {
        const { id, i, total, chunk } = JSON.parse(
            text.slice(PART_PREFIX.length),
        );

        if (typeof id !== "string" || id.length !== 36)
            return null;

        if (!Number.isInteger(total) || total < 1 || total > 128)
            return null;

        if (!Number.isInteger(i) || i < 0 || i >= total)
            return null;

        if (typeof chunk !== "string" || !chunk || chunk.length > SIZE)
            return null;

        if (!parts.has(id)) {
            if (parts.size >= 4) return null;

            parts.set(id, Array(total).fill(""));
        }

        const list = parts.get(id);

        if (!list || list.length !== total) return null;

        list[i] = chunk;

        console.log(`📥 Nhận phần ${i + 1}/${total}`);

        if (list.includes("")) return null;

        parts.delete(id);

        console.log("✅ Ghép dữ liệu thành công");

        return decodeURIComponent(list.join(""));
    } catch (error) {
        console.error("Lỗi ghép dữ liệu:", error);
        return null;
    }
};

export const sendCallSignal = (
    username: string,
    callId: string,
    action: CallAction,
    payload: CallPayload = {},
) => {
    const signal: CallSignal = {
        callId,
        action,
        createdAt: Date.now(),
        ...payload,
    };

    const text = CALL_PREFIX + JSON.stringify(signal);

    const send = (mes: string) => {
        return websocketService.send("SEND_CHAT", {
            type: "people",
            to: username,
            mes,
        });
    };

    console.log("📤 Gửi tín hiệu:", action);
    console.log("Độ dài:", text.length);

    if (action === "offer" || action === "answer") {
        return sendParts(text, send);
    }

    return send(text);
};

export const parseCallSignal = (
    text: string,
): CallSignal | null => {
    if (!isCallMessage(text)) return null;

    try {
        const data = JSON.parse(text.slice(CALL_PREFIX.length));

        if (!data || typeof data.callId !== "string" || !data.callId)
            return null;

        if (!Number.isFinite(data.createdAt)) return null;

        const actions: CallAction[] = [
            "invite",
            "accept",
            "reject",
            "cancel",
            "busy",
            "end",
            "offer",
            "answer",
            "ice",
            "camera_on",
            "camera_off",
        ];

        if (!actions.includes(data.action)) return null;

        if (data.action === "offer" || data.action === "answer") {
            if (data.description?.type !== data.action) return null;
            if (typeof data.description.sdp !== "string") return null;
        }

        if (data.action === "ice") {
            if (typeof data.candidate?.candidate !== "string")
                return null;
        }

        return data;
    } catch {
        return null;
    }
};