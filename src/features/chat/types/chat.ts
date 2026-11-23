export interface Conversation {
  name: string;
  type: 0 | 1;
  actionTime: string;
  lastMessage?: string;
  unreadCount?: number;
  avatar?: string;
}
export type TabType = "all" | "personal" | "group";

export interface ChatAttachment {
  kind: "image" | "document";
  url: string;
  name: string;
  format: string;
  mimeType?: string;
  size?: number;
}

export interface ChatMessage {
  id: number | string;
  name: string;
  to: string;
  mes: string;
  createAt: string;
  type: 0 | 1;
  attachments?: ChatAttachment[];
}

export interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
}

export interface MessageListProps {
  conversationId: string;
  conversationType: 0 | 1;
  messages: ChatMessage[];
  currentUsername: string;
  isLoading: boolean;
  isLoadingOlder: boolean;
  loadOlderMessages: () => void;
  historyError: string;
  retryHistory: () => void;
  searchQuery?: string;
}

export interface ChatHeaderProps {
  name: string;
  type: 0 | 1;
  avatarIndex: number;
  roomMembers?: RoomMember[];
}

export interface MessageComposerProps {
  onSendMessage: (
    text: string,
    attachments?: ChatAttachment[],
  ) => boolean | void;
}

export interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  currentUsername: string;
  onSelectConversation: (id: string) => void;
}

// Room
export interface RoomMember {
  id: number;
  name: string;
}

export interface RoomHistory {
  name: string;
  user: RoomMember[];
  chatMess: ChatMessage[];
}

export interface MessageSearchProps {
  query: string;
  resultCount: number;
  onQueryChange: (query: string) => void;
}
