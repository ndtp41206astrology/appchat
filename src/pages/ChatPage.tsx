import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/ index';
import { appendMessage, selectConversation, type ChatMessage } from '../store/slices/chatSlice';
import { MessageBubble } from '../components/MessageBubble';

export const ChatPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { conversations, activeConversationId, messages, currentUsername, isLoading } = useSelector((state: RootState) => state.chat);
  const [draft, setDraft] = useState('');
  const conversation = conversations.find((item) => item.id === activeConversationId);

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || !conversation) return;
    const message: ChatMessage = {
      id: `local-${Date.now()}`, name: 'duythuc', to: conversation.id, mes: draft.trim(),
      createAt: new Date().toISOString(), type: conversation.type,
    };
    dispatch(appendMessage(message));
    setDraft('');
  };

  return (
    <section className="chat-workspace" aria-label="Không gian trò chuyện">
      <aside className="chat-sidebar">
        <div className="sidebar-heading"><div><span className="eyebrow">KHÔNG GIAN CỦA BẠN</span><h1>Tin nhắn</h1></div><button className="icon-button" aria-label="Tạo cuộc trò chuyện">＋</button></div>
        <label className="search-box"><span>⌕</span><input aria-label="Tìm kiếm cuộc trò chuyện" placeholder="Tìm kiếm" /></label>
        <div className="conversation-label">GẦN ĐÂY <span>{conversations.length}</span></div>
        <nav className="conversation-list" aria-label="Cuộc trò chuyện">
          {conversations.map((item, index) => (
            <button key={item.id} className={`conversation-item ${activeConversationId === item.id ? 'selected' : ''}`} onClick={() => dispatch(selectConversation(item.id))}>
              <span className={`avatar avatar-${index}`}>{item.type === 1 ? '✳' : item.name.split(' ').map((part) => part[0]).slice(-2).join('')}</span>
              <span className="conversation-copy"><strong>{item.name}</strong><small>{item.lastMessage}</small></span>
              {item.unread ? <span className="unread-count">{item.unread}</span> : null}
            </button>
          ))}
        </nav>
        <div className="profile-card"><span className="avatar avatar-self">DT</span><span><strong>Duy Thức</strong><small><i /> Đang hoạt động</small></span><button className="icon-button" aria-label="Tùy chọn tài khoản">···</button></div>
      </aside>

      <section className="chat-panel">
        {conversation ? <>
          <header className="chat-header"><div className="chat-person"><span className={`avatar avatar-${conversations.findIndex((item) => item.id === conversation.id)}`}>{conversation.type === 1 ? '✳' : conversation.name.split(' ').map((part) => part[0]).slice(-2).join('')}</span><div><h2>{conversation.name}</h2><span className="presence"><i /> {conversation.type === 1 ? '3 thành viên' : 'Đang hoạt động'}</span></div></div><button className="icon-button" aria-label="Thông tin cuộc trò chuyện">···</button></header>
          <div className="message-area"><div className="date-divider"><span>HÔM NAY</span></div>{isLoading ? <div className="message-loading" role="status">Đang tải tin nhắn…</div> : messages.length ? <div className="message-stack">{messages.map((message) => <MessageBubble key={message.id} message={message} currentUsername={currentUsername} conversationType={conversation.type} />)}</div> : <div className="chat-empty-inline"><span className="empty-sparkle">✦</span><strong>Bắt đầu cuộc trò chuyện</strong><span>Gửi lời chào đầu tiên tới {conversation.name} nhé.</span></div>}</div>
          <form className="message-composer" onSubmit={sendMessage}><button type="button" className="attach-button" aria-label="Đính kèm">＋</button><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Nhập tin nhắn..." aria-label="Nội dung tin nhắn" /><button className="send-button" type="submit" disabled={!draft.trim()}><span>Gửi</span><span>↗</span></button></form>
        </> : <div className="welcome-state"><div className="welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-chat-card"><span>✳</span><i/><i/><i/></div><span className="art-star star-one">✦</span><span className="art-star star-two">✧</span><span className="art-dot dot-one"/><span className="art-dot dot-two"/></div><span className="eyebrow">KẾT NỐI MỖI NGÀY</span><h2>Trò chuyện bắt đầu từ đây</h2><p>Chọn một cuộc trò chuyện bên trái để tiếp tục kết nối với mọi người.</p><span className="welcome-hint">✨ &nbsp; Tin nhắn của bạn luôn được cập nhật tại đây</span></div>}
      </section>
    </section>
  );
};
