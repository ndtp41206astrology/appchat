import type { OnlineStatus } from "../hooks/useUserOnlineStatus.ts";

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
  kind: "image" | "document" | "audio" |"video";
  url: string;
  name: string;
  format: string;
  mimeType?: string;
  size?: number;
}

export interface MessageReference {
  id: number | string;
  clientId?: string;
  name: string;
  mes: string;
  attachments?: ChatAttachment[];
  isRecalled?: boolean;
}

export interface MessageMetadata {
  replyTo?: MessageReference;
  forwardedFrom?: {
    messageId?: number | string;
    senderName: string;
    conversationName: string;
    conversationType?: 0 | 1;
  };
  reactions?: Array<{ emoji: string; usernames: string[] }>;
}

export interface ChatMessage {
  id: number | string;
  name: string;
  to: string;
  mes: string;
  createAt: string;
  type: 0 | 1;
  attachments?: ChatAttachment[];
  clientId?: string;
  replyTo?: MessageReference;
  forwardedFrom?: MessageMetadata["forwardedFrom"];
  reactions?: MessageMetadata["reactions"];
  isRecalled?: boolean;
  isSeen?: boolean;
  isEdited?: boolean;
  isPinned?: boolean;
}

export interface MessageBubbleProps {
  message: ChatMessage;
  currentUsername: string;
  conversationType: 0 | 1;
  searchQuery?: string;
  onReply?: (message: ChatMessage) => void;
  onForward?: (message: ChatMessage) => void;
  onToggleReaction?: (message: ChatMessage, emoji: string) => void;
  onJumpToMessage?: (messageId: ChatMessage["id"]) => void;
  replyTargetExists?: boolean;
  onCallBack?: () => void;
  onRecall?: (message: ChatMessage) => boolean;
  isRecalled?: boolean;
  onEdit?: (message: ChatMessage, text: string) => boolean;
  onPin?: (message: ChatMessage) => boolean;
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
  onReply?: (message: ChatMessage) => void;
  onForward?: (message: ChatMessage) => void;
  onToggleReaction?: (message: ChatMessage, emoji: string) => void;
  onJumpToMessage?: (messageId: ChatMessage["id"]) => void;
  onCallBack?: () => void;
  onRecall?: (message: ChatMessage) => boolean;
  onEdit?: (message: ChatMessage, text: string) => boolean;
  onPin?: (message: ChatMessage) => boolean;
}

export interface ChatHeaderProps {
  name: string;
  type: 0 | 1;
  avatarIndex: number;
  roomMembers?: RoomMember[];
  isInfoOpen?: boolean;
  onToggle?: () => void;
  onBack?: () => void;
  presence?: OnlineStatus;
  onVideoCall?: () => void;
  isOpeningCamera?: boolean;
}

export interface MessageComposerProps {
  onSendMessage: (
    text: string,
    attachments?: ChatAttachment[],
    replyTo?: MessageReference | null,
  ) => boolean | void;
  replyTarget?: MessageReference | null;
  onCancelReply?: () => void;
  roomMembers?: RoomMember[];
  currentUsername?: string;
  isBlockedByMe?: boolean;
  isBlockedByOther?: boolean;
  onUnblock?: () => void;
  isRecalled?: boolean;
}

export interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  currentUsername: string;
  onSelectConversation: (id: string) => void;
}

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
  autoFocus?: boolean;
}

export interface ChatSharedItem {
  id: string;
  name: string;
  url: string;
  type: ChatSharedItemType;
  sizeLabel?: string;
  uploadedAt?: string;
}

export interface ChatInfoTarget {
  id: string;
  name: string;
  type: 0 | 1;
  avatarIndex: number;
  statusText?: string;
  memberCount?: number;
  isMuted?: boolean;
  isBlocked?: boolean;
  isOnline?: boolean;
  members?: RoomMember[];
}
export interface ChatInfoSidebarProps {
  isOpen: boolean;
  target: ChatInfoTarget | null;
  mediaItems?: ChatSharedItem[];
  fileItems?: ChatSharedItem[];
  messages?: ChatMessage[];
  searchQuery?: string;
  onSearchQueryChange: (query: string) => void;
  onSelectSearchMessage?: (message: ChatMessage) => void;
  onClose: () => void;
  onToggleMute?: (targetId: string) => void;
  onToggleBlock?: (targetId: string) => void | Promise<boolean>;
  blockedUsers?: string[];
  blockError?: string;
  onUnblockUser?: (username: string) => Promise<boolean>;
  onSearchClick?: () => void;
  onPreviewImage?: (item: ChatSharedItem) => void;
  onLeaveRoom?: (targetId: string) => void;
  existingNames?: string[];
}
export interface ChatInfoSearchProps {
  messages: ChatMessage[];
  query: string;
  onQueryChange: (query: string) => void;
  onBack: () => void;
  onClose: () => void;
  onSelectSearchMessage?: (message: ChatMessage) => void;
}

export interface ChatSharedItemsProps {
  mediaItems: ChatSharedItem[];
  fileItems: ChatSharedItem[];
  onPreviewImage?: (item: ChatSharedItem) => void;
}

export type ChatSharedItemType = "image" |"video"| "file";

export interface PendingCheck {
  id: number;
  username: string;
  timer: ReturnType<typeof setTimeout>;
}
export interface IncomingChatNotification {
  id: string;
  conversationName: string;
  conversationType: 0 | 1;
  senderName: string;
  preview: string;
}
// thu hồi
export interface RecallMessageModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  hasError: boolean;
}