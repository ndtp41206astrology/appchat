import type {
    CallHistory,
    CallHistoryStatus,
} from "../types/call";

const CALL_HISTORY_PREFIX = "__appchat_call_history__:";

export const createCallHistory = (history: CallHistory) => {
    return CALL_HISTORY_PREFIX + JSON.stringify(history);
};

export const isCallHistory = (text: string) => {
    return text.startsWith(CALL_HISTORY_PREFIX);
};

export const parseCallHistory = (
    text: string,
): CallHistory | null => {
    if (!isCallHistory(text)) return null;

    try {
        const data = JSON.parse(
            text.slice(CALL_HISTORY_PREFIX.length),
        );

        const statuses: CallHistoryStatus[] = [
            "completed",
            "missed",
            "rejected",
            "cancelled",
            "busy",
            "failed",
        ];

        if (!data || typeof data.callId !== "string") return null;

        if (!statuses.includes(data.status)) return null;

        if (typeof data.caller !== "string") return null;
        if (typeof data.receiver !== "string") return null;

        if (!["video", "voice"].includes(data.callType))
            return null;

        if (!Number.isInteger(data.duration) || data.duration < 0)
            return null;

        return data;
    } catch {
        return null;
    }
};

export const formatCallDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    if (hours > 0) {
        return `${hours} giờ ${minutes} phút ${remaining} giây`;
    }

    if (minutes > 0) {
        return `${minutes} phút ${remaining} giây`;
    }

    return `${remaining} giây`;
};
export const getCallHistoryText = (
    history: CallHistory,
    isMine: boolean,
) => {
    switch (history.status) {
        case "completed":
            return isMine ? "Cuộc gọi đi" : "Cuộc gọi đến";

        case "missed":
            return isMine ? "Không trả lời" : "Cuộc gọi nhỡ";

        case "cancelled":
            return isMine ? "Đã hủy cuộc gọi" : "Cuộc gọi nhỡ";

        case "rejected":
            return isMine
                ? "Cuộc gọi bị từ chối"
                : "Đã từ chối cuộc gọi";

        case "busy":
            return isMine ? "Người nhận đang bận" : "Cuộc gọi nhỡ";

        case "failed":
            return "Cuộc gọi thất bại";

        default:
            return "Cuộc gọi";
    }
};