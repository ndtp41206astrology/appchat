import { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { selectConversation } from "../../../store/slices/chatSlice";
import {
  setActiveTab,
  setIsCreateModalOpen,
  setSearchKeyword,
} from "../../../store/slices/contactSlice";
import type { Conversation, TabType } from "../types/chat";

export const useSidebar = () => {
  const dispatch = useAppDispatch();
  const { activeTab, searchKeyword, conversations, isLoading } = useAppSelector((state) => state.contact);
  const { activeConversationId } = useAppSelector(
    (state) => state.chat,
  );

  const filteredConversations = useMemo(() => {
    const cleanKeyword = searchKeyword.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "personal" && conversation.type === 0) ||
        (activeTab === "group" && conversation.type === 1);
      const matchesSearch =
        cleanKeyword === "" ||
        conversation.name.toLowerCase().includes(cleanKeyword);

      return matchesTab && matchesSearch;
    });
  }, [conversations, activeTab, searchKeyword]);

  const counts = useMemo(
    () => ({
      all: conversations.length,
      personal: conversations.filter((conversation) => conversation.type === 0)
        .length,
      group: conversations.filter((conversation) => conversation.type === 1)
        .length,
    }),
    [conversations],
  );

  return {
    activeTab,
    activeConversationId,
    counts,
    filteredConversations,
    isLoading,
    searchKeyword,
    createRoom: () => dispatch(setIsCreateModalOpen(true)),
    selectTab: (tab: TabType) => dispatch(setActiveTab(tab)),
    selectConversation: (payload: string | Conversation) => {
      const name = typeof payload === "string" ? payload : payload.name;
      dispatch(selectConversation(name));
    },
    updateSearchKeyword: (keyword: string) =>
      dispatch(setSearchKeyword(keyword)),
  };
};
