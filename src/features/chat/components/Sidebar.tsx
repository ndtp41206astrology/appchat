import React, { useMemo } from 'react';
// Sửa lỗi typo đường dẫn (bỏ khoảng trắng trước hooks)
import { useAppDispatch, useAppSelector } from '../../../store/hooks'; 
import {
  setActiveTab,
  setSearchKeyword,
  setSelectedConversation,
  setIsCreateModalOpen,
} from '../../../store/slices/contactSlice';
import { ContactSkeleton } from './ContactSkeleton';
import type { Conversation } from '../types/chat';
import { ConversationItem } from './ConversationItem';

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { conversations, activeTab, searchKeyword, selectedConversation, isLoading } =
    useAppSelector((state) => state.contact);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation: Conversation) => {
      // Lọc theo tab (all, personal, group)
      let matchesTab = true;
      if (activeTab === 'personal') {
        matchesTab = conversation.type === 0;
      } else if (activeTab === 'group') {
        matchesTab = conversation.type === 1;
      }

      // Lọc theo từ khóa tìm kiếm
      const cleanKeyword = searchKeyword.trim().toLowerCase();
      const matchesSearch =
        cleanKeyword === '' || conversation.name.toLowerCase().includes(cleanKeyword);

      return matchesTab && matchesSearch;
    });
  }, [conversations, activeTab, searchKeyword]);

  // Đếm số lượng cho từng Tab điều hướng
  const counts = useMemo(() => {
    const all = conversations.length;
    const personal = conversations.filter((c) => c.type === 0).length;
    const group = conversations.filter((c) => c.type === 1).length;
    return { all, personal, group };
  }, [conversations]);

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full select-none">
      {/* Header Sidebar & Nút tạo phòng */}
      <div className="p-4 space-y-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Tin nhắn</h2>
          <button
            onClick={() => dispatch(setIsCreateModalOpen(true))}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#A78BFA] hover:bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Tạo phòng
          </button>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="relative">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => dispatch(setSearchKeyword(e.target.value))}
            placeholder="Tìm kiếm người dùng hoặc phòng..."
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#A78BFA]/50 focus:bg-white transition-all"
          />
        </div>

        {/* Tab điều hướng (Dùng 'group' đồng bộ với chat.ts) */}
        <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-semibold text-gray-500">
          <button
            onClick={() => dispatch(setActiveTab('all'))}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'all' ? 'bg-white text-[#7C3AED] shadow-sm font-bold' : 'hover:text-gray-800'
            }`}
          >
            Tất cả ({counts.all})
          </button>
          <button
            onClick={() => dispatch(setActiveTab('personal'))}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'personal' ? 'bg-white text-[#7C3AED] shadow-sm font-bold' : 'hover:text-gray-800'
            }`}
          >
            Cá nhân ({counts.personal})
          </button>
          <button
            onClick={() => dispatch(setActiveTab('group'))}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'group' ? 'bg-white text-[#7C3AED] shadow-sm font-bold' : 'hover:text-gray-800'
            }`}
          >
            Nhóm ({counts.group})
          </button>
        </div>
      </div>

      {/* Danh sách hội thoại */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {isLoading ? (
          <ContactSkeleton />
        ) : filteredConversations.length > 0 ? (
          filteredConversations.map((item, index) => (
            <ConversationItem
              key={item.name}
              item={item}
              isSelected={selectedConversation?.name === item.name}
              onSelect={(conv) => dispatch(setSelectedConversation(conv))}
            />
          ))
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center p-4">
            <div className="w-12 h-12 bg-purple-50 text-[#A78BFA] rounded-full flex items-center justify-center mb-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">Không tìm thấy hội thoại</p>
            <p className="text-xs text-gray-400 mt-1">Thử điều chỉnh từ khóa hoặc đổi tab danh mục.</p>
          </div>
        )}
      </div>
    </aside>
  );
};