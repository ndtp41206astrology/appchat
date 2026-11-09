import React from "react";
import type { ChatSidebarProps } from "../types/chat";

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  activeConversationId,
  currentUsername,
  onSelectConversation,
}) => {
  return (
    <aside className="chat-sidebar">
      <div className="sidebar-heading">
        <div>
          <span className="eyebrow">KHÔNG GIAN CỦA BẠN</span>
          <h1>Tin nhắn</h1>
        </div>
        <button className="icon-button" aria-label="Tạo cuộc trò chuyện">
          ＋
        </button>
      </div>

      <label className="search-box">
        <span>⌕</span>
        <input aria-label="Tìm kiếm cuộc trò chuyện" placeholder="Tìm kiếm" />
      </label>

      <div className="conversation-label">
        GẦN ĐÂY <span>{conversations.length}</span>
      </div>

      <nav className="conversation-list" aria-label="Cuộc trò chuyện">
        {conversations.map((item, index) => (
          <button
            key={item.name}
            className={`conversation-item ${activeConversationId === item.name ? "selected" : ""}`}
            onClick={() => onSelectConversation(item.name)}
          >
            <span className={`avatar avatar-${index}`}>
              {item.type === 1 ? "✳" : item.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="conversation-copy">
              <strong>{item.name}</strong>
              <small>{item.lastMessage || "Chưa có tin nhắn"}</small>
            </span>
            {item.unreadCount ? (
              <span className="unread-count">{item.unreadCount}</span>
            ) : null}
          </button>
        ))}
      </nav>

      <div className="profile-card">
        <span className="avatar avatar-self">
          {currentUsername ? currentUsername.slice(0, 2).toUpperCase() : "US"}
        </span>
        <span>
          <strong>{currentUsername || "Người dùng"}</strong>
          <small>
            <i /> Đang hoạt động
          </small>
        </span>
        <button className="icon-button" aria-label="Tùy chọn tài khoản">
          ···
        </button>
      </div>
    </aside>
  );
};
