import React from "react";
import type { ChatHeaderProps } from "../types/chat";

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  name,
  type,
  avatarIndex,
  isInfoOpen = false, // đóng mở tab
  onToggle,
}) => {
  return (
    <header className="chat-header">
      <div className="chat-person">
        <span className={`avatar avatar-${avatarIndex}`}>
          {type === 1
            ? "✳"
            : name
                .split(" ")
                .map((part) => part[0])
                .slice(-2)
                .join("")}
        </span>
        <div>
          <h2>{name}</h2>
          <span className="presence">
            <i /> {type === 1 ? "3 thành viên" : "Đang hoạt động"}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isInfoOpen}
        className="icon-button"
        aria-label="Thông tin cuộc trò chuyện"
      >
        ···
      </button>
    </header>
  );
};