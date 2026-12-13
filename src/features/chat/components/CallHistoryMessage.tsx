import {
    Video,
    Phone,
    PhoneMissed,
    ArrowDownLeft,
    ArrowUpRight,
} from "lucide-react";

import type { CallHistory } from "../types/call";

import {
    formatCallDuration,
    getCallHistoryText,
} from "../utils/callHistory";
import {useTranslation} from "react-i18next";

interface CallHistoryMessageProps {
    history: CallHistory;
    isMine: boolean;
    onCallBack?: () => void;
}

export const CallHistoryMessage = ({
                                       history,
                                       isMine,
                                       onCallBack,
                                   }: CallHistoryMessageProps) => {
    const isCompleted = history.status === "completed";
    const { t } = useTranslation();

    const isMissed =
        !isMine &&
        ["missed", "cancelled", "busy"].includes(history.status);

    const title = getCallHistoryText(history, isMine);

    const CallIcon =
        history.callType === "video" ? Video : Phone;

    return (
        <div className="w-60 max-w-full overflow-hidden
            rounded-2xl border border-[var(--border)]
            bg-[var(--card-bg)] shadow-sm">

            <div className="flex items-center gap-3 p-4">

                <div
                    className={`grid size-11 shrink-0
                        place-items-center rounded-full ${
                        isMissed
                            ? "bg-red-500/10 text-red-500"
                            : "bg-[var(--accent-bg)] text-[var(--accent)]"
                    }`}
                >
                    {isMissed ? (
                        <PhoneMissed size={21} />
                    ) : (
                        <CallIcon size={21} />
                    )}
                </div>

                <div className="min-w-0">
                    <p
                        className={`text-sm font-semibold ${
                            isMissed
                                ? "text-red-500"
                                : "text-[var(--text-h)]"
                        }`}
                    >
                        {title}
                    </p>

                    <div className="mt-1 flex items-center gap-1
                        text-xs text-[var(--text)]">

                        {isMine ? (
                            <ArrowUpRight size={14} />
                        ) : (
                            <ArrowDownLeft size={14} />
                        )}

                        {isCompleted
                            ? formatCallDuration(history.duration)
                            : history.callType === "video"
                                ? t("call.video_call")
                                : t("call.voice_call")}
                    </div>
                </div>
            </div>

            {onCallBack && (
                <button
                    type="button"
                    onClick={onCallBack}
                    className="flex w-full items-center justify-center
                        gap-2 border-t border-[var(--border)]
                        py-2.5 text-sm font-semibold
                        text-[var(--accent)] transition-colors
                        hover:bg-[var(--accent-bg)]"
                >
                    <CallIcon size={16} />
                    {t("call.call_back")}
                </button>
            )}
        </div>
    );
};