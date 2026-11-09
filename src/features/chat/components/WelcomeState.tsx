import React from "react";

export const WelcomeState: React.FC = () => {
  return (
    <div className="welcome-state">
      <div className="welcome-art">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-chat-card">
          <span>✳</span>
          <i />
          <i />
          <i />
        </div>
        <span className="art-star star-one">✦</span>
        <span className="art-star star-two">✧</span>
        <span className="art-dot dot-one" />
        <span className="art-dot dot-two" />
      </div>
      <span className="eyebrow">KẾT NỐI MỖI NGÀY</span>
      <h2>Trò chuyện bắt đầu từ đây</h2>
      <p>
        Chọn một cuộc trò chuyện bên trái để tiếp tục kết nối với mọi người.
      </p>
      <span className="welcome-hint">
        &nbsp; Tin nhắn của bạn luôn được cập nhật tại đây
      </span>
    </div>
  );
};
