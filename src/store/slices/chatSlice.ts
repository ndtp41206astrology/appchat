import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ChatMessage {
  id: string;
  name: string;
  to: string;
  mes: string;
  createAt: string;
  type: 0 | 1;
}

export interface Conversation {
  id: string;
  name: string;
  type: 0 | 1;
  lastMessage?: string;
  unread?: number;
}

interface ChatState {
  activeConversationId: string | null;
  conversations: Conversation[];
  messages: ChatMessage[];
  isLoading: boolean;
  isLoadingOlder: boolean;
  hasMore: boolean;
  page: number;
  pageSize: number;
  currentUsername: string;
}

const initialState: ChatState = {
  activeConversationId: null,
  conversations: [
    { id: 'linhnguyen', name: 'Linh Nguyễn', type: 0, lastMessage: 'Mai mình trao đổi tiếp nhé', unread: 2 },
    { id: 'frontend-team', name: 'Frontend Team', type: 1, lastMessage: 'Đã cập nhật giao diện chat' },
    { id: 'minhtran', name: 'Minh Trần', type: 0, lastMessage: 'Cảm ơn bạn!' },
  ],
  messages: [],
  isLoading: false,
  isLoadingOlder: false,
  hasMore: true,
  page: 0,
  pageSize: 50,
  currentUsername: 'duythuc',
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    selectConversation(state, action: PayloadAction<string | null>) {
      state.activeConversationId = action.payload;
      state.messages = [];
      state.page = 0;
      state.hasMore = true;
      state.isLoading = Boolean(action.payload);
      state.isLoadingOlder = false;
    },
    setMessages(state, action: PayloadAction<ChatMessage[]>) {
      state.messages = action.payload;
      state.isLoading = false;
      state.isLoadingOlder = false;
      state.page = action.payload.length ? 1 : 0;
      state.hasMore = action.payload.length >= state.pageSize;
    },
    appendMessage(state, action: PayloadAction<ChatMessage>) {
      if (!state.messages.some((message) => message.id === action.payload.id)) {
        state.messages.push(action.payload);
      }
    },
    prependMessages(state, action: PayloadAction<ChatMessage[]>) {
      const existingIds = new Set(state.messages.map((message) => message.id));
      state.messages = [...action.payload.filter((message) => !existingIds.has(message.id)), ...state.messages];
      state.page += 1;
      state.isLoadingOlder = false;
      state.hasMore = action.payload.length >= state.pageSize;
    },
    setLoading(state, action: PayloadAction<boolean>) { state.isLoading = action.payload; },
    setLoadingOlder(state, action: PayloadAction<boolean>) { state.isLoadingOlder = action.payload; },
    setHasMore(state, action: PayloadAction<boolean>) { state.hasMore = action.payload; },
  },
});

export const { selectConversation, setMessages, appendMessage, prependMessages, setLoading, setLoadingOlder, setHasMore } = chatSlice.actions;
export default chatSlice.reducer;
