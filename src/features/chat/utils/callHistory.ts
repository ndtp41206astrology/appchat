import type {
    CallHistory,
    CallHistoryStatus,
} from "../types/call";
import i18n from "i18next";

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

    const h = i18n.t("call.hour", { count: hours });
    const m = i18n.t("call.minute", { count: minutes });
    const s = i18n.t("call.second", { count: remaining });

    if (hours > 0) {
        return `${h} ${m} ${s}`;
    }

    if (minutes > 0) {
        return `${m} ${s}`;
    }

    return s;
};
export const getCallHistoryText = (
    history: CallHistory,
    isMine: boolean,
) => {
    switch (history.status) {
        case "completed":
            return isMine
                ? i18n.t("call.outgoing")
                : i18n.t("call.incoming_call");

        case "missed":
            return isMine
                ? i18n.t("call.no_answer")
                : i18n.t("call.missed");

        case "cancelled":
            return isMine
                ? i18n.t("call.cancelled")
                : i18n.t("call.missed");

        case "rejected":
            return isMine
                ? i18n.t("call.rejected")
                : i18n.t("call.declined");

        case "busy":
            return isMine
                ? i18n.t("call.busy")
                : i18n.t("call.missed");

        case "failed":
            return i18n.t("call.failed");

        default:
            return i18n.t("call.default");
    }
};