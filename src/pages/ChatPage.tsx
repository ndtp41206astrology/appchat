
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import type{ChatConversation} from '../store/slices/chatSlice';
import { useAppDispatch } from '../store/hooks';
import type { RootState } from '../store/ index.ts';

import {
  setConversation,
  setIsLoading
} from '../store/slices/contactSlice';

import {
  setConversations,
  selectConversation,
  appendMessage,
  setLoading,
  type ChatMessage
} from '../store/slices/chatSlice';

import { Sidebar } from '../features/chat/components/Sidebar';
import type { Conversation } from '../features/chat/types/chat';

import { MessageList } from '../components/MessageList';

export const ChatPage: React.FC = () => {
  const dispatch = useAppDispatch();

  const { selectedConversation } = useSelector(
    (state: RootState) => state.contact
  );

  const {
    conversations,
    activeConversationId,
    messages,
    currentUsername,
    isLoading,
    isLoadingOlder
  } = useSelector((state: RootState) => state.chat);

  // Quản lý nội dung tin nhắn
  const [draft, setDraft] = useState('');

  useEffect(() => {
    dispatch(setIsLoading(true));
    dispatch(setLoading(true));

    const mockData: Conversation[] = [
      {
        name: "LONG-ROOM",
        type: 1,
        actionTime: "2026-11-02 10:00:00",
        lastMessage: "Chào mọi người trong phòng!"
      },
      {
        name: "ti",
        type: 0,
        actionTime: "2026-11-02 09:30:00",
        lastMessage: "Hello bạn ơi"
      }
    ];

    const timer = setTimeout(() => {
      // Lưu dữ liệu cho Sidebar
      dispatch(setConversation(mockData));

      // Chuyển dữ liệu sang chatSlice
      const chatData = mockData.map((item) => ({
        id: item.name.toLowerCase().replace(/\s+/g, '-'),
        name: item.name,
        type: item.type,
        lastMessage: item.lastMessage,
        unread: item.unreadCount
      }));

      dispatch(setConversations(chatData));

      dispatch(setIsLoading(false));
      dispatch(setLoading(false));
    }, 500);

    return () => clearTimeout(timer);
  }, [dispatch]);


  useEffect(() => {
    if (selectedConversation) {
      const conversationId = selectedConversation.name
        .toLowerCase()
        .replace(/\s+/g, '-');

      dispatch(selectConversation(conversationId));
    } else {
      dispatch(selectConversation(null));
    }
  }, [selectedConversation, dispatch]);


  const conversation = conversations.find(
    (item: ChatConversation) => item.id === activeConversationId
  );


  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!draft.trim() || !conversation) return;

    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      name: currentUsername,
      to: conversation.id,
      mes: draft.trim(),
      createAt: new Date().toISOString(),
      type: conversation.type,
    };

    dispatch(appendMessage(message));
    setDraft('');
  };


  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      <Sidebar />

      <main className="flex-1 flex flex-col bg-white">

        {conversation ? (
          <>
            {/* Header */}
            <header className="chat-header">
              <div className="chat-person">
                <div>
                  <h2>{conversation.name}</h2>

                  <span className="presence">
                    {conversation.type === 1
                      ? '4 thành viên'
                      : 'Đang hoạt động'}
                  </span>
                </div>
              </div>

              <button
                className="icon-button"
                aria-label="Thông tin cuộc trò chuyện"
              >
                ...
              </button>
            </header>

            <MessageList
              conversationId={conversation.id}
              conversationType={conversation.type}
              messages={messages}
              currentUsername={currentUsername}
              isLoading={isLoading}
              isLoadingOlder={isLoadingOlder}
            />

            <form
              className="message-composer"
              onSubmit={sendMessage}
            >
              <button
                type="button"
                className="attach-button"
                aria-label="Thêm tệp"
              >
                +
              </button>

              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Nhập tin nhắn..."
                aria-label="Nội dung tin nhắn"
              />

              <button
                className="send-button"
                type="submit"
                disabled={!draft.trim()}
              >
                <span>Gửi</span>
                <span>→</span>
              </button>
            </form>
          </>
        ) : (

          <div className="flex-1 flex items-center justify-center">
            <div className="welcome-state text-center">

              <span className="eyebrow">
                KẾT NỐI MỖI NGÀY
              </span>

              <h2>Trò chuyện bắt đầu từ đây</h2>

              <p>
                Chọn một cuộc trò chuyện bên trái để tiếp tục
                kết nối với mọi người.
              </p>

              <span className="welcome-hint">
                ✨ Tin nhắn của bạn luôn được cập nhật tại đây
              </span>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};
