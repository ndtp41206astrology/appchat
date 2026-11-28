import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChatMessage, ChatSharedItem } from "../types/chat";
import {
  getMutedConversationIdsMock,
  setConversationMutedMock,
} from "../services/mockConversationMuteApi";
import { useBlockedUsers } from "./useBlockedUsers";

export type ViewAllMode = "media" | "files" | null;

const MAX_MEDIA_PREVIEW = 6;
const MAX_FILES_PREVIEW = 4;

const formatFileSize = (bytes?: number): string | undefined => { //làm tròn dung lượng của file
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes <= 0) {
    return undefined;
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatInitials = (name: string, type: 0 | 1): string => { // lấy chư viết tắt cho avt
  if (type === 1) return "*";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .map((part) => part[0])
    .slice(-2)
    .join("")
    .toUpperCase();
};

export interface UseChatInfoSidebarParams {
  messages?: ChatMessage[];
  targetId?: string;
  name?: string;
  type?: 0 | 1;
  statusText?: string;
  memberCount?: number;
  mediaItems?: ChatSharedItem[];
  fileItems?: ChatSharedItem[];
}

export const useChatInfoSidebar = ({
  messages = [],
  targetId,
  name = "",
  type = 0,
  statusText,
  memberCount = 3,
  mediaItems: externalMediaItems,
  fileItems: externalFileItems,
}: UseChatInfoSidebarParams = {}) => {
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [viewAllMode, setViewAllMode] = useState<ViewAllMode>(null);
  const [mutedIds, setMutedIds] = useState<Record<string, boolean>>({});
  const { blockedUsers, isBlocked: isUserBlocked, block, unblock, error: blockError } = useBlockedUsers();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;
    void getMutedConversationIdsMock().then((ids) => {
      if (isMounted) setMutedIds(Object.fromEntries(ids.map((id) => [id, true])));
    });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    setIsInfoOpen(false);
    setViewAllMode(null);
    setIsSearchOpen(false);
    setSearchQuery("");
  }, [targetId]);

  const parsedAttachments = useMemo(() => {
    const media: ChatSharedItem[] = [];
    const files: ChatSharedItem[] = [];

    messages.forEach((msg, msgIndex) => {
      const list = msg.attachments ?? [];

      list.forEach((att, attIndex) => {
        if (!att?.url) return;

        const isImage =
          att.kind === "image" ||
          (att.mimeType?.toLowerCase().startsWith("image/") ?? false) ||
          /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(att.url);

        const item: ChatSharedItem = {
          id: `${msg.id ?? msgIndex}-${attIndex}-${att.name}`,
          name: att.name || "Tệp đính kèm",
          url: att.url,
          type: isImage ? "image" : "file",
          sizeLabel: formatFileSize(att.size),
          uploadedAt: msg.createAt,
        };

        if (isImage) {
          media.push(item);
        } else {
          files.push(item);
        }
      });
    });

    return { mediaItems: media, fileItems: files };
  }, [messages]);

  const mediaItems = externalMediaItems ?? parsedAttachments.mediaItems;
  const fileItems = externalFileItems ?? parsedAttachments.fileItems;

  const conversationKey = targetId ?? name;
  const isDirectChat = type === 0;

  const initials = useMemo(() => formatInitials(name, type), [name, type]);

  const resolvedStatusText = useMemo(() => {
    if (statusText) return statusText;
    return isDirectChat ? "Đang hoạt động" : `${memberCount} thành viên`;
  }, [statusText, isDirectChat, memberCount]);

  const previewMedia = useMemo(
    () => mediaItems.slice(0, MAX_MEDIA_PREVIEW),
    [mediaItems],
  );

  const previewFiles = useMemo(
    () => fileItems.slice(0, MAX_FILES_PREVIEW),
    [fileItems],
  );

  const toggleInfo = useCallback(() => setIsInfoOpen((prev) => !prev), []);
  const closeInfo = useCallback(() => setIsInfoOpen(false), []);

  const openAllMedia = useCallback(() => setViewAllMode("media"), []);
  const openAllFiles = useCallback(() => setViewAllMode("files"), []);
  const closeViewAll = useCallback(() => setViewAllMode(null), []);

  const handleToggleMute = useCallback((id: string) => {
    const nextMuted = !mutedIds[id];
    setMutedIds((prev) => ({ ...prev, [id]: nextMuted }));
    void setConversationMutedMock(id, nextMuted).catch(() => {
      setMutedIds((prev) => ({ ...prev, [id]: !nextMuted }));
    });
  }, [mutedIds]);

  const handleToggleBlock = useCallback(async (id: string) => {
    if (isUserBlocked(id)) return unblock(id);
    return block(id);
  }, [block, isUserBlocked, unblock]);

  const toggleSearch = useCallback(()=>{
    setIsSearchOpen((prev)=>{
      const next = !prev;
      if(!next){
        setSearchQuery("");
      }
      return next;
    });
  },[])
  const closeSearch = useCallback(() => { //ghi nhớ hàm 
    setIsSearchOpen(false);
    setSearchQuery("");
  }, []);

  return {
    isInfoOpen,
    viewAllMode,
    mediaItems,
    fileItems,
    previewMedia,
    previewFiles,
    conversationKey,
    isDirectChat,
    initials,
    resolvedStatusText,
    isMuted: Boolean(mutedIds[conversationKey]),
    isBlocked: isUserBlocked(conversationKey),
    blockedUsers,
    blockError,
    handleUnblockUser: unblock,
    isSearchOpen,
    searchQuery,
    setSearchQuery,
    toggleInfo,
    closeInfo,
    openAllMedia,
    openAllFiles,
    closeViewAll,
    handleToggleMute,
    handleToggleBlock,
    toggleSearch,
    closeSearch,
  };
};
