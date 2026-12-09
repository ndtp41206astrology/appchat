import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

interface CreateRoomModalProps {
    isOpen: boolean;
    roomName: string;
    error: string | null;
    isSubmitting: boolean;
    onChangeRoomName: (value: string) => void;
    onClose: () => void;
    onSubmit: () => void;
}

export function CreateRoomModal({
    isOpen,
    roomName,
    error,
    isSubmitting,
    onChangeRoomName,
    onClose,
    onSubmit,
}: CreateRoomModalProps) {
    const { t } = useTranslation();

    if (!isOpen) return null;

    const handleFormSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: "var(--card-bg)",
                    borderColor: "var(--border)",
                    color: "var(--text)",
                    boxShadow: "var(--shadow)",
                }}
                className="w-full max-w-sm rounded-xl border p-5"
                onClick={(e) => e.stopPropagation()}
            >
                <h3
                    style={{ color: "var(--text-h)" }}
                    className="text-base font-semibold"
                >
                    {t("create_room.title")}
                </h3>
                <p className="mt-1 text-xs">
                    {t("create_room.description")}
                </p>

                <form onSubmit={handleFormSubmit} className="mt-4 space-y-3">
                    <input
                        type="text"
                        autoFocus
                        value={roomName}
                        onChange={(e) => onChangeRoomName(e.target.value)}
                        placeholder={t("create_room.name_placeholder")}
                        disabled={isSubmitting}
                        style={{
                            backgroundColor: "var(--bg)",
                            borderColor: error ? "#ef4444" : "var(--border)",
                            color: "var(--text-h)",
                        }}
                        className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-50"
                    />

                    {error && (
                        <p className="text-xs font-medium text-red-500 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            style={{
                                backgroundColor: "var(--bg)",
                                borderColor: "var(--border)",
                                color: "var(--text)",
                            }}
                            className="rounded-lg border px-3.5 py-2 text-sm font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
                        >
                            {t("create_room.cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                backgroundColor: "var(--accent)",
                                color: "#ffffff",
                            }}
                            className="rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                            {isSubmitting ? t("create_room.creating") : t("create_room.submit")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}