import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
    ChatMessage,
    Conversation,
    MessageMetadata,
    MessageReference,
} from "../../features/chat/types/chat";
import {logoutSuccess} from "./authSlice.ts";

interface ChatState {
    activeConversationId: string | null;
    conversations: Conversation[];
    messagesByConversation: Record<string, ChatMessage[]>;
    membersByRoom: Record<string, string[]>;
    replyTargetsByConversation: Record<string, MessageReference>;
    messageMetadataByConversation: Record<string, Record<string, MessageMetadata>>;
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
    membersByRoom: {},
    replyTargetsByConversation: {},
    messageMetadataByConversation: {},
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
    rawCount?: number;
};
type MetadataPayload = {
    messagesByConversation: ChatState["messageMetadataByConversation"];
    replyTargetsByConversation: ChatState["replyTargetsByConversation"];
};

function isOptimistic(message: ChatMessage) {
    return typeof message.id === "number" && message.id < 0;
}

function upsertMessage(messages: ChatMessage[], incoming: ChatMessage) {
    let index = messages.findIndex((item) => String(item.id) === String(incoming.id));

    if (index < 0 && incoming.clientId) {
        index = messages.findIndex(
            (item) => item.name === incoming.name && item.clientId === incoming.clientId,
        );
    }

    // Chỉ so nội dung khi ghép tin tạm với tin server thiếu clientId ở một phía.
    if (index < 0 && !isOptimistic(incoming)) {
        index = messages.findIndex(
            (item) =>
                isOptimistic(item) &&
                !(item.clientId && incoming.clientId) &&
                item.name === incoming.name &&
                item.to === incoming.to &&
                item.type === incoming.type &&
                item.mes.trim() === incoming.mes.trim() &&
                JSON.stringify(item.attachments ?? []) === JSON.stringify(incoming.attachments ?? []) &&
                (item.createAt === incoming.createAt ||
                    Math.abs(Date.parse(item.createAt) - Date.parse(incoming.createAt)) < 60_000),
        );
    }

    if (index < 0) {
        messages.push(incoming);
        return;
    }

    const existing = messages[index];
    const preferExisting = !isOptimistic(existing) && isOptimistic(incoming);
    const preferred = preferExisting ? existing : incoming;
    const fallback = preferExisting ? incoming : existing;

    messages[index] = {
        ...fallback,
        ...preferred,
        clientId: preferred.clientId ?? fallback.clientId,
        replyTo: preferred.replyTo ?? fallback.replyTo,
        forwardedFrom: preferred.forwardedFrom ?? fallback.forwardedFrom,
        reactions: preferred.reactions ?? fallback.reactions,
    };
}

function mergeMessages(history: ChatMessage[], cached: ChatMessage[]) {
    const merged = [...cached];
    for (const message of history) upsertMessage(merged, message);
    return merged.sort((a, b) => Date.parse(a.createAt) - Date.parse(b.createAt));
}

function deduplicateRoomMembers(members: unknown[]): string[] {
    if (!Array.isArray(members)) return [];
    const seen = new Set<string>();
    const result: string[] = [];

    for (const member of members) {
        const value = member && typeof member === "object" && "name" in member
            ? member.name
            : member;
        if (typeof value !== "string") continue;

        const name = value.trim();
        const key = name.toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        result.push(name);
    }
    return result;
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
            const { key, messages } = action.payload;
            state.messagesByConversation[key] = mergeMessages(
                messages,
                state.messagesByConversation[key] ?? [],
            );
            state.isLoading = false;
            state.isLoadingOlder = false;
            state.page = 1;
            const rawCount = action.payload.rawCount ?? messages.length;
            state.hasMore = rawCount >= state.pageSize;
        },
        appendMessage(state, action: PayloadAction<{ key: string; message: ChatMessage }>) {
            const { key, message } = action.payload;
            upsertMessage((state.messagesByConversation[key] ??= []), message);
        },
        prependMessages(state, action: PayloadAction<HistoryPayload>) {
            const { key, messages } = action.payload;
            state.messagesByConversation[key] = mergeMessages(
                messages,
                state.messagesByConversation[key] ?? [],
            );
            state.page += 1;
            state.isLoadingOlder = false;
            const rawCount = action.payload.rawCount ?? messages.length;
            state.hasMore = rawCount >= state.pageSize;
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
        setRoomMembers(state, action: PayloadAction<{ roomName: string; members: unknown[] }>) {
            const key = action.payload.roomName.trim();
            if (!key) return;
            state.membersByRoom[key] = deduplicateRoomMembers(action.payload.members);
        },
        hydrateMessageMetadata(state, action: PayloadAction<MetadataPayload>) {
            state.messageMetadataByConversation = action.payload.messagesByConversation;
            state.replyTargetsByConversation = action.payload.replyTargetsByConversation;
        },
        setReplyTarget(state, action: PayloadAction<{ key: string; target: MessageReference | null }>) {
            const { key, target } = action.payload;
            if (target) state.replyTargetsByConversation[key] = target;
            else delete state.replyTargetsByConversation[key];
        },
        setMessageMetadata(
            state,
            action: PayloadAction<{ key: string; messageId: string; metadata: MessageMetadata }>,
        ) {
            const { key, messageId, metadata } = action.payload;
            const entries = (state.messageMetadataByConversation[key] ??= {});
            entries[messageId] = { ...entries[messageId], ...metadata };
        },
    },
    extraReducers: (builder) => {
        builder.addCase(logoutSuccess, () => initialState);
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
    setRoomMembers,
    hydrateMessageMetadata,
    setReplyTarget,
    setMessageMetadata,
} = chatSlice.actions;

export default chatSlice.reducer;