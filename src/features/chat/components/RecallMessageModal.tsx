import { X } from "lucide-react";
import type {RecallMessageModalProps} from "../types/chat.ts";
import {useTranslation} from "react-i18next";



export const RecallMessageModal = ({
                                       onConfirm,
                                       onCancel,
                                       hasError,
                                   }: RecallMessageModalProps) => {
    const { t } = useTranslation();
    return (
        <div
            className="fixed inset-0 z-[150] flex items-center
                justify-center bg-black/35 p-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={t("chat.recall_label")}
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-sm rounded-2xl
                    border border-[var(--border)]
                    bg-[var(--card-bg)] p-6 shadow-xl"
            >
                <button
                    type="button"
                    onClick={onCancel}
                    aria-label={t("chat.close")}
                    className="absolute right-4 top-4 grid size-8
                        place-items-center rounded-full
                        text-[var(--text)] transition
                        hover:bg-[var(--surface-muted)]"
                >
                    <X size={18} />
                </button>

                <h2 className="text-lg font-semibold text-[var(--text-h)]">
                    {t("chat.recall_title")}
                </h2>

                <p className="mt-2 text-sm leading-6 text-[var(--text)]">
                    {t("chat.recall_description")}
                </p>

                {hasError && (
                    <p role="alert" className="mt-3 text-sm text-red-500">
                        {t("chat.recall_error")}
                    </p>
                )}

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-xl px-5 py-2.5
                            text-sm font-medium text-[var(--text)]
                            transition hover:bg-[var(--surface-muted)]"
                    >
                        {t("chat.cancel")}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded-xl bg-red-500 px-5 py-2.5
                            text-sm font-medium text-white
                            transition hover:bg-red-600
                            active:scale-95"
                    >
                        {t("chat.recall_confirm")}
                    </button>
                </div>
            </div>
        </div>
    );
};