import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChatMessage, ChatSharedItem } from "../types/chat";
import { useLeaveRoom } from "./useLeaveRoom";
import {
  getMutedConversationIdsMock,
  setConversationMutedMock,
} from "../services/mockConversationMuteApi";
import { useBlockedUsers } from "./useBlockedUsers";
import { useAppDispatch, useAppSelector } from "../../../store/hooks.ts";
import { setCustomConversationName } from "../../../store/slices/contactSlice.ts";
export type ViewAllMode = "media" | "files" | null;

const MAX_MEDIA_PREVIEW = 6;
const MAX_FILES_PREVIEW = 4;

const formatFileSize = (bytes?: number): string | undefined => {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes <= 0) {
    return undefined;
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatInitials = (name: string, type: 0 | 1): string => {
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
  externalQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onLeaveRoom?: (roomName: string) => void;
  onCloseSidebar?: () => void;
  existingNames?: string[];
}

export const useChatInfoSidebar = ({
  messages = [],
  targetId,
  name = "",
  type = 0,
  statusText,
  memberCount,
  mediaItems: externalMediaItems,
  fileItems: externalFileItems,
  externalQuery,
  onSearchQueryChange,
  onLeaveRoom,
  onCloseSidebar,
  existingNames,
}: UseChatInfoSidebarParams = {}) => {
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [viewAllMode, setViewAllMode] = useState<ViewAllMode>(null);
  const [mutedIds, setMutedIds] = useState<Record<string, boolean>>({});
  const { blockedUsers, isBlocked: isUserBlocked, block, unblock, error: blockError } = useBlockedUsers();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchView, setIsSearchView] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [internalQuery, setInternalQuery] = useState("");

  const conversationKey = targetId ?? name;
  const customNames = useAppSelector((state) => state.contact.customNames);
  const displayName = useMemo(() => {
    const custom = customNames[conversationKey]?.trim();
    return custom || name;
  }, [customNames, conversationKey, name]);
  const isDirectChat = type === 0;

  const dispatch = useAppDispatch();
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  const leaveRoom = useLeaveRoom({
    roomName: name || undefined,
    isDirectChat,
    onSuccess: (roomName) => {
      onLeaveRoom?.(roomName);
      onCloseSidebar?.();
      setIsInfoOpen(false);
    },
  });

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
    setIsSearchView(false);
    setSearchQuery("");
    setIsEditingName(false);
    setDraftName("");
    setNameError(null);
    if (!onSearchQueryChange) {
      setInternalQuery("");
    }
  }, [targetId, onSearchQueryChange]);

  const startEditName = useCallback(() => {
    setDraftName(displayName);
    setNameError(null);
    setIsEditingName(true);
  }, [displayName]);

  const cancelEditName = useCallback(() => {
    setIsEditingName(false);
    setDraftName("");
    setNameError(null);
  }, []);

  const saveEditName = useCallback(() => {
    const trimmed = draftName.trim();
    if (trimmed) {
      const normalizeNext = trimmed.toLowerCase()
      const originalLower = name.trim().toLowerCase();
      const currentCustomLower = (customNames[conversationKey]?? "").trim().toLowerCase();
    
      const takenNames = new Set<string>([
        ...(existingNames ?? []).map((item) => item.trim()),
        ...Object.values(customNames).map((item) => item.trim().toLowerCase()).filter(Boolean),
      ]);
      if (originalLower && originalLower !== normalizeNext){
        takenNames.delete(originalLower);
      }
      if(currentCustomLower && currentCustomLower !== trimmed){
        takenNames.delete(currentCustomLower);
      }

      if (
      normalizeNext !== displayName.trim().toLowerCase() &&
      takenNames.has(normalizeNext)
    ) {
      setNameError("Tên này đã trùng với một cuộc trò chuyện khác");
      return;
      }
    }

    if (!conversationKey) {
      setIsEditingName(false);
      setNameError(null);
      return;
    }

    dispatch(
      setCustomConversationName({
        key: conversationKey,
        customName: trimmed,
      }),
    );
    setNameError(null);
    setIsEditingName(false);
  }, [conversationKey, customNames, dispatch, displayName, draftName, existingNames]);

  const parsedAttachments = useMemo(() => {
    const media: ChatSharedItem[] = [];
    const files: ChatSharedItem[] = [];

    messages.forEach((msg, msgIndex) => {
      const list = msg.attachments ?? [];

      list.forEach((att, attIndex) => {
        if (!att?.url) return;
        
        const mime = att.mimeType?.toLowerCase() ?? "";
        const isAudio =
          att.kind === "audio" ||
          mime.startsWith("audio/") ||
          /\.(mp3|wav|aac|m4a|flac|opus)(\?|$)/i.test(att.url);

        if (isAudio) {
          return;
        }

        const isImage =
          att.kind === "image" ||
          (att.mimeType?.toLowerCase().startsWith("image/") ?? false) ||
          /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(att.url);

        const isVideo =
          att.kind === "video" ||
          (att.mimeType?.toLowerCase().startsWith("video/") ?? false) ||
          /\.(mp4|webm|mov|ogg|m4v)(\?|$)/i.test(att.url);

        if (isImage || isVideo) {
          media.push({
            id: `${msg.id ?? msgIndex}-${attIndex}-${att.name}`,
            name: att.name || (isVideo ? "Video" : "Hình ảnh"),
            url: att.url,
            type: isVideo ? "video" : "image",
            sizeLabel: formatFileSize(att.size),
            uploadedAt: msg.createAt,
          });
          return;
        } 
        if (
          att.kind === "audio" ||
          att.mimeType?.toLowerCase().startsWith("audio/")
        ) {
          return;
        }
        files.push({
          id: `${msg.id ?? msgIndex}-${attIndex}-${att.name}`,
          name: att.name || "Tệp đính kèm",
          url: att.url,
          type: "file",
          sizeLabel: formatFileSize(att.size),
          uploadedAt: msg.createAt,
        });
      });
    });
    return { mediaItems: media, fileItems: files };
  }, [messages]);

  const mediaItems = externalMediaItems ?? parsedAttachments.mediaItems;
  const fileItems = externalFileItems ?? parsedAttachments.fileItems;

  const initials = useMemo(() => formatInitials(name, type), [name, type]);

  const resolvedStatusText = useMemo(() => {
    if (isDirectChat) {
      return statusText ||"Đang hoạt động";
    }
    if (typeof memberCount === "number") {
      return `${memberCount} thành viên`;
    }
    return statusText || "Phòng trò chuyện";
  }, [statusText, isDirectChat, memberCount]);

  const previewMedia = useMemo(
    () => mediaItems.slice(0, MAX_MEDIA_PREVIEW),
    [mediaItems],
  );

  const previewFiles = useMemo(
    () => fileItems.slice(0, MAX_FILES_PREVIEW),
    [fileItems],
  );

  const query = externalQuery ?? internalQuery;

  const setQuery = useCallback(
    (val: string) => {
      if (onSearchQueryChange) {
        onSearchQueryChange(val);
      } else {
        setInternalQuery(val);
      }
    },
    [onSearchQueryChange],
  );

  const toggleInfo = useCallback(() => setIsInfoOpen((prev) => !prev), []);
  const closeInfo = useCallback(() => {
    setIsInfoOpen(false);
    onCloseSidebar?.();
  }, [onCloseSidebar]);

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

  const toggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => {
      const next = !prev;
      if (!next) {
        setSearchQuery("");
      }
      return next;
    });
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchQuery("");
  }, []);

  const handleOpenSearch = useCallback(() => {
    setIsSearchView(true);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setIsSearchView(false);
    setQuery("");
  }, [setQuery]);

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
    isSearchView,
    searchQuery,
    setSearchQuery,
    query,
    setQuery,
    toggleInfo,
    closeInfo,
    openAllMedia,
    openAllFiles,
    closeViewAll,
    handleToggleMute,
    handleToggleBlock,
    toggleSearch,
    closeSearch,
    handleOpenSearch,
    handleCloseSearch,
    ...leaveRoom,
    isEditingName,
    draftName,
    setDraftName,
    nameError,
    setNameError,
    startEditName,
    cancelEditName,
    saveEditName,
    displayName,
  };
};