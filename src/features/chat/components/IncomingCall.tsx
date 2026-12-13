import { Phone, PhoneOff, Video } from "lucide-react";
import type {IncomingCallProps} from "../types/call.ts";
import {useTranslation} from "react-i18next";



export const IncomingCall = ({
                                 username,
                                 onAccept,
                                 onReject,
                                 isOpening,
                             }: IncomingCallProps) => {
    const { t } = useTranslation();
    return (
        <div className="fixed inset-0 z-[100] flex items-center
            justify-center bg-black/40 p-4 backdrop-blur-sm">

            <div
                role="dialog"
                aria-modal="true"
                aria-label={t("call.incoming")}
                className="flex w-full max-w-sm flex-col
                    items-center rounded-3xl
                    bg-[var(--card-bg)] px-8 py-10 shadow-2xl"
            >
                <div className="relative mb-6">
                    <div className="absolute inset-0 animate-ping
                        rounded-full bg-violet-400 opacity-20" />

                    <div className="relative grid size-24
                        place-items-center rounded-full
                        bg-[var(--accent)] text-4xl
                        font-semibold text-white">
                        {username.charAt(0).toUpperCase()}
                    </div>
                </div>

                <h2 className="text-xl font-semibold
                    text-[var(--text-h)]">
                    {username}
                </h2>

                <div className="mt-2 flex items-center gap-2
                    text-sm text-[var(--text)]">
                    <Video size={17} />
                    {t("call.incoming")}...
                </div>

                <div className="mt-10 flex gap-14">
                    <div className="flex flex-col items-center gap-2">
                        <button
                            type="button"
                            onClick={onReject}
                            aria-label={t("call.reject")}
                            className="grid size-14 place-items-center
                                rounded-full bg-red-500 text-white
                                transition hover:scale-110
                                hover:bg-red-600"
                        >
                            <PhoneOff size={24} />
                        </button>

                        <span className="text-xs text-[var(--text)]">
                        {t("call.reject")}
                        </span>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <button
                            type="button"
                            onClick={onAccept}
                            disabled={isOpening}
                            aria-label={t("call.accept")}
                            className="grid size-14 place-items-center
                                rounded-full bg-emerald-500 text-white
                                transition hover:scale-110
                                hover:bg-emerald-600
                                disabled:opacity-50"
                        >
                            <Phone size={24} />
                        </button>

                        <span className="text-xs text-[var(--text)]">
                          {t("call.accept")}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};