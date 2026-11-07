import React from 'react';
import type { Conversation } from '../types/chat';

interface Props {
  item: Conversation;
  isSelected: boolean;
  onSelect: (item: Conversation) => void;
}

export const ConversationItem: React.FC<Props> = ({ item, isSelected, onSelect }) => {
  return (
    <div
      onClick={() => onSelect(item)}
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
        isSelected ? 'bg-[#F3E8FF] border-l-4 border-[#7C3AED]' : 'hover:bg-gray-50'
      }`}
    >
    //lấy chữ cái đầu làm avt mặc định
      <div className="w-10 h-10 rounded-full bg-purple-100 text-[#7C3AED] flex items-center justify-center font-bold text-sm shrink-0">
        {item.type === 1 ? '👨‍👩‍👧‍👦' : item.name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline">
          <h4 className="text-sm font-semibold text-gray-800 truncate">{item.name}</h4>
          <span className="text-[10px] text-gray-400">{item.actionTime}</span>
        </div>
        <p className="text-xs text-gray-500 truncate mt-0.5">
          {item.lastMessage || (item.type === 1 ? 'Phòng chat mới' : 'Bắt đầu cuộc trò chuyện')}
        </p>
      </div>
    </div>
  );
};