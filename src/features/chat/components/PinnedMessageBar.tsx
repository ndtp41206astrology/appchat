import { Pin, PinOff, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ChatMessage } from "../types/chat";

interface PinnedMessageBarProps {
    message: ChatMessage;
    onJump: () => void;
    onUnpin: () => void;
}

export const PinnedMessageBar = ({
                                     message,
                                     onJump,
                                     onUnpin,
                                 }: PinnedMessageBarProps) => {
    const { t } = useTranslation();

    return (
        <div
            className="flex shrink-0 items-center gap-3
                border-b border-[var(--border)]
                bg-[var(--card-bg)] px-5 py-3"
        >
            <button
                type="button"
                onClick={onJump}
                className="group flex min-w-0 flex-1
                    cursor-pointer items-center gap-3
                    text-left"
            >
                <div
                    className="grid size-10 shrink-0
                        place-items-center rounded-xl
                        bg-[var(--accent-bg)]
                        text-[var(--accent)]"
                >
                    <Pin size={19} />
                </div>

                <div
                    className="min-w-0 flex-1

                        pl-3"
                >
                    <div
                        className="flex items-center gap-2
                            text-xs font-semibold
                            text-[var(--accent)]"
                    >
                        {t("chat.pinned_message")}

                        <span
                            className="truncate font-normal
                                text-[var(--text-subtle)]"
                        >
                            · {message.name}
                        </span>
                    </div>

                    <p
                        className="mt-1 truncate text-sm
                            text-[var(--text-h)]"
                    >
                        {message.mes ||
                            t("chat.reply_attachment")}
                    </p>
                </div>

            </button>

            <button
                type="button"
                onClick={onUnpin}
                title={t("chat.unpin_action")}
                aria-label={t("chat.unpin_action")}
                className="grid size-9 shrink-0
                    cursor-pointer place-items-center
                    rounded-full text-[var(--text-subtle)]
                    transition hover:bg-[var(--accent-bg)]
                    hover:text-[var(--accent)]"
            >
                <PinOff size={18} />
            </button>
        </div>
    );
};