import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  ChatMessage,
  Conversation,
  TabType,
} from "../../features/chat/types/chat";
import { logoutSuccess } from "./authSlice.ts";

interface ContactState {
  conversations: Conversation[];
  activeTab: TabType;
  searchKeyword: string;
  selectedConversation: Conversation | null;
  isLoading: boolean;
  blockedUsers: string[];
  blockedBy: string[];
  customNames: Record<string, string>;
}
const CUSTOM_NAMES_STORAGE_KEY = "appchat_custom_conversation_name_v1";
const loadCustomNames = (): Record<string, string> => {
  if(typeof window === "undefined") return{};
  try {
    const raw = window.localStorage.getItem(CUSTOM_NAMES_STORAGE_KEY);
    if(!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed: {};

  } catch {
    return{};
  }
};

const saveCustomNames = (names: Record<string, string>) => {
  if (typeof window === "undefined") return;
  try{
    window.localStorage.setItem(CUSTOM_NAMES_STORAGE_KEY, JSON.stringify(names));

  } catch {}
}

const initialState: ContactState = {
  conversations: [],
  activeTab: "all",
  searchKeyword: "",
  selectedConversation: null,
  isLoading: false,
  blockedUsers: [],
  blockedBy: [],
  customNames: loadCustomNames(),
};

export interface SyncConversationActivityPayload {
  message: ChatMessage;
  currentUsername: string;
  activeConversationName?: string | null;
  fallbackKey?: string;
  silent?:boolean;
}

const parseActionTime = (value?: string | number): number => {
  if (value === undefined || value === null || value === "") return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;

  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : 0;
  }

  const isoLike = trimmed.replace(" ", "T"); //đồng bộ với bên userlist, k bị lệch múi giờ
  const normalized = /(Z|[+-]\d{2}:?\d{2})$/i.test(isoLike)
    ? isoLike
    : `${isoLike}Z`;

  const ts = new Date(normalized).getTime();
  return Number.isNaN(ts) ? 0 : ts;
};

const sortConversationsByActionTime = (conversations: Conversation[]) => {
  return [...conversations].sort(
    (a, b) => parseActionTime(b.actionTime) - parseActionTime(a.actionTime),
  );
};

const dedupeAndSortConversations = (list: Conversation[]): Conversation[] => {
  const map = new Map<string, Conversation>();

  for (const item of list) {
    const existing = map.get(item.name);
    if (!existing) {
      map.set(item.name, item);
      continue;
    }

    const itemTime = parseActionTime(item.actionTime);
    const existingTime = parseActionTime(existing.actionTime);
    // giu thong tin ban moi hon
    const keepNew = itemTime >= existingTime;

    map.set(item.name, {
      ...existing,
      ...(keepNew ? item : {}),
      lastMessage:
        (keepNew ? item.lastMessage : existing.lastMessage) ||
        item.lastMessage ||
        existing.lastMessage,
      unreadCount: Math.max(existing.unreadCount ?? 0, item.unreadCount ?? 0),
    });
  }

  return sortConversationsByActionTime([...map.values()]);
};

const getMessagePreview = (message: ChatMessage): string => {
  const text = (message.mes ?? "").trim();
  if (text) return text;

  const firstAttachment = message.attachments?.[0];
  if (!firstAttachment) return "";

  const mime = firstAttachment.mimeType?.toLowerCase() ?? "";
  const urlOrName = `${firstAttachment.url ?? ""} ${firstAttachment.name ?? ""}`;

  const isImage =
    firstAttachment.kind === "image" ||
    mime.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$|\s)/i.test(urlOrName);

  if (isImage) {
    return "[Hình ảnh]";
  }

  const isAudio =
    firstAttachment.kind === "audio" ||
    mime.startsWith("audio/") ||
    /\.(mp3|wav|aac|m4a|flac|opus|ogg)(\?|$|\s)/i.test(urlOrName);

  if (isAudio) {
    return "[Tin nhắn thoại]";
  }

  const isVideo =
    firstAttachment.kind === "video" ||
    mime.startsWith("video/") ||
    /\.(mp4|webm|mov|m4v|mkv|avi)(\?|$|\s)/i.test(urlOrName);

  if (isVideo) {
    return `[VIDEO] ${firstAttachment.name || "Video"}`;
  }

  return `[Tài liệu] ${firstAttachment.name}`;
};

const resolveTargetConversationName = (
  message: ChatMessage,
  currentUsername: string,
  fallbackKey?: string,
): string => {
  if (message.type === 1) {
    return message.to || fallbackKey || message.name;
  }

  const isMine = message.name === currentUsername;
  const peer = isMine ? message.to : message.name;
  return peer || fallbackKey || message.to || message.name;
};

export const contactSlice = createSlice({
  name: "contact",
  initialState,
  reducers: {
    setConversation: (state, action: PayloadAction<Conversation[]>) => {
      const prevConversations = state.conversations;
      const selectedName = state.selectedConversation?.name;
      const incoming = dedupeAndSortConversations(action.payload);

      const merged = incoming.map((item) => {
        const local = prevConversations.find((c) => c.name === item.name);
        if (!local) return item;

        const localTime = parseActionTime(local.actionTime);
        const itemTime = parseActionTime(item.actionTime);
        const useLocal = localTime > itemTime;

        return {
          ...item,
          actionTime: useLocal ? local.actionTime : item.actionTime,
          lastMessage: item.lastMessage || local.lastMessage,
          unreadCount:
            item.name === selectedName
              ? 0
              : Math.max(local.unreadCount ?? 0, item.unreadCount ?? 0),
        };
      });

      // giữ lại hội thoại được lưu trên local
      for (const local of prevConversations) {
        if (!merged.some((m) => m.name === local.name)) {
          merged.push(local);
        }
      }

      state.conversations = dedupeAndSortConversations(merged); // hop nhat cac cuoc hoi thoai trung nhau
    },
    addConversation: (state, action: PayloadAction<Conversation>) => {
      const exists = state.conversations.some(
        (c) => c.name === action.payload.name,
      );
      if (!exists) {
        state.conversations = sortConversationsByActionTime([
          action.payload,
          ...state.conversations,
        ]);
      }
    },
    syncConversationActivity: (
      state,
      action: PayloadAction<SyncConversationActivityPayload>,
    ) => {
      const { message, currentUsername, activeConversationName, fallbackKey } =
        action.payload;

      const targetName = resolveTargetConversationName(
        message,
        currentUsername,
        fallbackKey,
      );
      if (!targetName) return;

      const isMine = message.name === currentUsername;
      const isOpened =
        activeConversationName === targetName ||
        state.selectedConversation?.name === targetName;
      
      const nowIso = new Date ().toISOString();
      const nextTime = message.createAt || nowIso;
      const nextPreview = getMessagePreview(message);
      const idx = state.conversations.findIndex((c) => c.name === targetName);

      if (idx === -1) {
        const created: Conversation = {
          name: targetName,
          type: message.type,
          actionTime: nextTime,
          lastMessage: nextPreview,
          unreadCount: !isMine && !isOpened ? 1 : 0,
        };
        state.conversations = dedupeAndSortConversations([
          created,
          ...state.conversations,
        ]);
        return;
      }

      const current = state.conversations[idx];
      const currentTs = parseActionTime(current.actionTime);
      const nextTs = parseActionTime(nextTime);
      let effectiveActionTime = current.actionTime;
        if (nextTs > 0 && (nextTs >= currentTs || currentTs === 0)) {
          effectiveActionTime = nextTime;
        } else if (!current.actionTime) {
          effectiveActionTime = nextTime || nowIso;
        }
      state.conversations[idx] = {
        ...current,
        type: message.type ?? current.type,
        actionTime: effectiveActionTime,
        lastMessage: nextPreview || current.lastMessage,
        unreadCount: isMine || isOpened ? 0 : (current.unreadCount ?? 0) + 1,
      };

      state.conversations = dedupeAndSortConversations(state.conversations);
    },
    markConversationRead: (state, action: PayloadAction<string>) => {
      const target = state.conversations.find((c) => c.name === action.payload);
      if (target) {
        target.unreadCount = 0;
      }
    },
    setActiveTab: (state, action: PayloadAction<TabType>) => {
      state.activeTab = action.payload;
    },
    setSearchKeyword: (state, action: PayloadAction<string>) => {
      state.searchKeyword = action.payload;
    },
    setSelectedConversation: (
      state,
      action: PayloadAction<Conversation | null>,
    ) => {
      state.selectedConversation = action.payload;
      if (action.payload?.name) {
        const target = state.conversations.find(
          (c) => c.name === action.payload?.name,
        );
        if (target) {
          target.unreadCount = 0;
        }
      }
    },
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setBlockedUsers: (state, action: PayloadAction<string[]>) => {
      state.blockedUsers = action.payload;
    },
    setCustomConversationName: (
      state,
      action: PayloadAction<{ key: string; customName: string }>,
    ) => {
      const key = action.payload.key.trim();
      if (!key) return;
      const trimmed = action.payload.customName.trim();

      if (trimmed) {
        state.customNames[key] = trimmed;
      } else {
        delete state.customNames[key];
      }
      saveCustomNames(state.customNames);
    },
    setBlockedBy: (
      state,
      action: PayloadAction<{ username: string; blocked: boolean }>,
    ) => {
      const { username, blocked } = action.payload;
      const rest = state.blockedBy.filter(
        (u) =>
          u.localeCompare(username, undefined, { sensitivity: "accent" }) !== 0,
      );
      state.blockedBy = blocked ? [...rest, username] : rest;
    },
    
  },
  extraReducers: (builder) => {
    builder.addCase(logoutSuccess, () => initialState);
  },
});

export const {
  setConversation,
  addConversation,
  syncConversationActivity,
  markConversationRead,
  setActiveTab,
  setSearchKeyword,
  setSelectedConversation,
  setIsLoading,
  setBlockedUsers,
  setBlockedBy,
  setCustomConversationName,
} = contactSlice.actions;

export default contactSlice.reducer;
