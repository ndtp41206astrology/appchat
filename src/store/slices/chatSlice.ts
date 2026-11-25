import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {Conversation, ChatMessage} from "../../features/chat/types/chat";

interface ChatState {
    activeConversationId: string | null;
    conversations: Conversation[];
    messagesByConversation: Record<string, ChatMessage[]>;
    isLoading: boolean;
    isLoadingOlder: boolean;
    hasMore: boolean;
    page: number;
    pageSize: number;
    currentUsername: string;
}

const initialState: ChatState = {
    activeConversationId: null,
    conversations: [],
    messagesByConversation: {},
    isLoading: false,
    isLoadingOlder: false,
    hasMore: true,
    page: 0,
    pageSize: 50,
    currentUsername: "duythuc",
};
type HistoryPayload = {
    key: string;
    messages: ChatMessage[];
};

function mergeMessages(history: ChatMessage[], cached: ChatMessage[]) {
    const byId = new Map<string, ChatMessage>();

    for (const message of cached) {
        byId.set(String(message.id), message);
    }

    for (const message of history) {
        byId.set(String(message.id), message);
    }

    return [...byId.values()].sort(
        (a, b) => Date.parse(a.createAt) - Date.parse(b.createAt),
    );
}

export const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        selectConversation(state, action: PayloadAction<string | null>) {
            if (state.activeConversationId === action.payload) return;
            state.activeConversationId = action.payload;
            state.page = 0;
            state.hasMore = true;
            state.isLoading = false;
            state.isLoadingOlder = false;
        },
        setMessages(state, action: PayloadAction<HistoryPayload>) {
            const {key, messages} = action.payload;

            state.messagesByConversation[key] = mergeMessages(
                messages,
                state.messagesByConversation[key] ?? [],
            );

            state.isLoading = false;
            state.isLoadingOlder = false;
            state.page = 1;
            state.hasMore = messages.length >= state.pageSize;
        },
        appendMessage(
            state,
            action: PayloadAction<{ key: string; message: ChatMessage }>,
        ) {
            const {key, message} = action.payload;
            const messages = (state.messagesByConversation[key] ??= []);

            if (messages.some((item) => String(item.id) === String(message.id))) {
                return;
            }

            messages.push(message);
        },
        prependMessages(state, action: PayloadAction<HistoryPayload>) {
            const {key, messages} = action.payload;

            state.messagesByConversation[key] = mergeMessages(
                messages,
                state.messagesByConversation[key] ?? [],
            );

            state.page += 1;
            state.isLoadingOlder = false;
            state.hasMore = messages.length >= state.pageSize;
        },
        setLoading(state, action: PayloadAction<boolean>) {
            state.isLoading = action.payload;
        },
        setLoadingOlder(state, action: PayloadAction<boolean>) {
            state.isLoadingOlder = action.payload;
        },
        setHasMore(state, action: PayloadAction<boolean>) {
            state.hasMore = action.payload;
        },
    },
});

export const {
    selectConversation,
    setMessages,
    appendMessage,
    prependMessages,
    setLoading,
    setLoadingOlder,
    setHasMore,
} = chatSlice.actions;
export default chatSlice.reducer;
