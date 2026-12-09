import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Conversation } from '../types/chat';
import { useAppSelector } from '../../../store/hooks';
import { formatConversationPreview } from '../hooks/useSidebar';

interface ConversationItemProps {
    item: Conversation;
    isSelected: boolean;
    onSelect: (conversation: Conversation) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({ item, isSelected, onSelect }) => {
    const { t } = useTranslation();
    const customNames = useAppSelector((state) => state.contact.customNames);
    const rawCustom = customNames?.[item.name];
    const displayName = typeof rawCustom === "string" && rawCustom.trim().length > 0 ? rawCustom.trim() : item.name;
    const unreadCount = item.unreadCount ?? 0;
    const hasUnread = unreadCount > 0 && !isSelected;

    const previewText = formatConversationPreview(item.lastMessage ?? '', t);
    const fallbackText =
        item.type === 1
            ? t('sidebar.public_room_fallback')
            : t('sidebar.direct_chat_fallback');

    const getInitials = (name: string) => (name ? name.charAt(0).toUpperCase() : '');

    const formatTime = (time: string) => {
        if (!time) return '';
        const isoLike = time.trim().replace(' ', 'T');
        const normalized = /(Z|[+-]\d{2}:?\d{2})$/i.test(isoLike)
            ? isoLike
            : `${isoLike}Z`;

        const date = new Date(normalized);
        if (Number.isNaN(date.getTime())) return '';

        const hh = String(date.getHours()).padStart(2, '0'); // lấy time theo máy
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    };

    return (
        <div
            onClick={() => onSelect(item)}
            className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer transition-all duration-200 border ${
                isSelected
                    ? 'bg-[var(--accent-bg)] border-[var(--accent-border)]/70 shadow-xs'
                    : 'border-transparent hover:bg-[var(--bg)]'
            }`}
        >
            {/* Avt hoặc chữ cái đầu */}
            <div className="relative flex-shrink-0">
                {item.avatar ? (
                    <img
                        src={item.avatar}
                        alt={item.name}
                        className={`w-11 h-11 rounded-full object-cover border ${
                            isSelected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
                        }`}
                    />
                ) : (
                    <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold text-base transition-colors ${
                            isSelected
                                ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                                : 'bg-[var(--accent-bg)] text-[var(--accent)] group-hover:bg-[var(--accent)]/20'
                        }`}
                    >
                        {item.type === 1 ? (
                            <svg className="w-5 h-5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                        ) : (
                            getInitials(item.name)
                        )}
                    </div>
                )}
            </div>

            {/* Thông tin hội thoại */}
            <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 mb-0.5">
                    <h4
                        className={`truncate text-sm leading-snug text-[var(--text-h)] ${
                            isSelected || hasUnread ? 'font-bold' : 'font-semibold'
                        }`}
                    >
                        {displayName}
                    </h4>
                    <span
                        className={`text-[11px] tabular-nums flex-shrink-0 ${
                            hasUnread || isSelected
                                ? 'font-semibold text-[var(--accent)]'
                                : 'text-[var(--text)]/75'
                        }`}
                    >
                        {formatTime(item.actionTime)}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <p
                        className={`text-xs truncate ${
                            hasUnread
                                ? 'font-semibold text-[var(--text-h)]'
                                : previewText
                                  ? 'text-[var(--text)]/90'
                                  : 'text-[var(--text)]/70 italic'
                        }`}
                    >
                        {previewText || fallbackText}
                    </p>

                    {hasUnread && (
                        <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--accent)] text-white dark:text-slate-950 text-[11px] font-bold flex items-center justify-center shadow-xs">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};