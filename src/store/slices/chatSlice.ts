import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {Conversation, ChatMessage, MessageMetadata, MessageReference} from "../../features/chat/types/chat";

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
    replyTargetsByConversation: Record<string, MessageReference>;
    messageMetadataByConversation: Record<string, Record<string, MessageMetadata>>;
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
    replyTargetsByConversation: {},
    messageMetadataByConversation: {},
};
type HistoryPayload = {
    key: string;
    messages: ChatMessage[];
};

function mergeMessages(history: ChatMessage[], cached: ChatMessage[]) {
    const merged: ChatMessage[] = [];

    for (const message of [...cached, ...history]) {
        const existingIndex = merged.findIndex((item) =>
            isDuplicateMessage(item, message),
        );

        if (existingIndex === -1) {
            merged.push(message);
        } else {
            const existing = merged[existingIndex];
            const existingIsOptimistic =
                typeof existing.id === "number" && existing.id < 0;
            const incomingIsOptimistic =
                typeof message.id === "number" && message.id < 0;

    for (const message of history) {
        const previous = byId.get(String(message.id));
        byId.set(String(message.id), {
            ...previous,
            ...message,
            replyTo: message.replyTo ?? previous?.replyTo,
            forwardedFrom: message.forwardedFrom ?? previous?.forwardedFrom,
            reactions: message.reactions ?? previous?.reactions,
        });
            if (existingIsOptimistic && !incomingIsOptimistic) {
                merged[existingIndex] = message;
            }
        }
    }

    return merged.sort(
        (a, b) => Date.parse(a.createAt) - Date.parse(b.createAt),
    );
}

function isDuplicateMessage (a: ChatMessage, b: ChatMessage): boolean { // kiểm tra nếu như có 2 tin nhắn trùng nhau
    if (String(a.id)===String(b.id)) return true;

    const sameContent =
        a.name === b.name &&
        a.to === b.to &&
        a.type === b.type &&
        a.mes.trim() === b.mes.trim() &&
        JSON.stringify(a.attachments ?? []) === JSON.stringify(b.attachments ?? []);

    if (!sameContent) return false;

    const timeA = Date.parse(a.createAt);
    const timeB = Date.parse(b.createAt);
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
        return Math.abs(timeA - timeB) < 5_000;
    }

    return a.createAt === b.createAt;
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
            
            const existingIndex = messages.findIndex((item)=> isDuplicateMessage(item,message),);

            if (existingIndex !== -1) {
                if (typeof messages[existingIndex].id === "number" && messages[existingIndex].id < 0) {
                messages[existingIndex] = message;
                }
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
        hydrateMessageMetadata(state, action: PayloadAction<{
            messagesByConversation: Record<string, Record<string, MessageMetadata>>;
            replyTargetsByConversation: Record<string, MessageReference>;
        }>) {
            state.messageMetadataByConversation = action.payload.messagesByConversation;
            state.replyTargetsByConversation = action.payload.replyTargetsByConversation;
        },
        setReplyTarget(state, action: PayloadAction<{ key: string; target: MessageReference | null }>) {
            const { key, target } = action.payload;
            if (target) state.replyTargetsByConversation[key] = target;
            else delete state.replyTargetsByConversation[key];
        },
        setMessageMetadata(state, action: PayloadAction<{
            key: string;
            messageId: string;
            metadata: MessageMetadata;
        }>) {
            const { key, messageId, metadata } = action.payload;
            const conversationMetadata = state.messageMetadataByConversation[key] ??= {};
            conversationMetadata[messageId] = {
                ...conversationMetadata[messageId],
                ...metadata,
            };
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
    hydrateMessageMetadata,
    setReplyTarget,
    setMessageMetadata,
} = chatSlice.actions;
export default chatSlice.reducer;
