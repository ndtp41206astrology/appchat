export interface Conversation {
  name: string;
  type: 0 | 1;
  actionTime: string;
  lastMessage?: string;
  unreadCount?: number;
  avatar?: string;
}
export type TabType = 'all' | 'personal' | 'group' ;