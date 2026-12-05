import React from 'react';
import type { Conversation } from '../types/chat';

interface ConversationItemProps {
    item: Conversation;
    isSelected: boolean;
    onSelect: (conversation: Conversation) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({ item, isSelected, onSelect }) => {
    const unreadCount = item.unreadCount ?? 0;

    const getInitials = (name: string) => (name ? name.charAt(0).toUpperCase() : '');

    const formatTime = (time: string) => {
        if (!time) return '';
        const formattedString = time.replace(' ', 'T');
        const date = new Date(formattedString);
        if (isNaN(date.getTime())) return time;
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    return (
        <div
            onClick={() => onSelect(item)}
            className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all duration-200 border ${
                isSelected
                    ? 'bg-[var(--accent-bg)] border-[var(--accent-border)] shadow-sm'
                    : 'border-transparent hover:bg-[var(--bg)]'
            }`}
        >
            {/* Avt hoặc chữ cái đầu */}
            <div className="relative flex-shrink-0">
                {item.avatar ? (
                    <img
                        src={item.avatar}
                        alt={item.name}
                        className="w-12 h-12 rounded-full object-cover"
                    />
                ) : (
                    <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-lg ${
                            isSelected
                                ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                                : 'bg-[var(--accent-bg)] text-[var(--accent)]'
                        }`}
                    >
                        {item.type === 1 ? (
                            <svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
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
                <div className="flex items-center justify-between gap-2 mb-1">
                    <h4
                        className={`font-semibold truncate text-sm ${
                            isSelected ? 'text-[var(--text-h)]' : 'text-[var(--text-h)]'
                        }`}
                    >
                        {item.name}
                    </h4>
                    <span
                        className={`text-xs flex-shrink-0 ${
                            unreadCount > 0 && !isSelected
                                ? 'font-semibold text-[var(--accent)]'
                                : 'text-[var(--text)]'
                        }`}
                    >
                        {formatTime(item.actionTime)}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <p
                        className={`text-xs truncate ${
                            unreadCount > 0 && !isSelected
                                ? 'font-semibold text-[var(--text-h)]'
                                : 'text-[var(--text)]'
                        }`}
                    >
                        {item.lastMessage || (item.type === 1 ? 'Phòng chat công khai' : 'Hội thoại cá nhân')}
                    </p>

                    {unreadCount > 0 && !isSelected && (
                        <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--accent)] text-white dark:text-slate-950 text-[11px] font-bold flex items-center justify-center">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};