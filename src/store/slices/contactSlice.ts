import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Conversation, TabType } from "../../features/chat/types/chat";
interface ContactState {
  conversations: Conversation[];
  activeTab: TabType;
  searchKeyword: string;
  selectedConversation: Conversation | null;
  isLoading: boolean;
  isCreateModalOpen: boolean;
}
const initialState: ContactState = {
  conversations: [],
  activeTab: "all",
  searchKeyword: "",
  selectedConversation: null,
  isLoading: false,
  isCreateModalOpen: false,
};
const sortConversationsByActionTime = (conversations: Conversation[]) => {
  return conversations.sort((a, b) => {
    const timeA = new Date(a.actionTime?.replace(" ", "T")|| 0).getTime();
    const timeB = new Date(b.actionTime?.replace(" ", "T")|| 0).getTime();
    return timeB - timeA;
  });
};

export const contactSlice = createSlice({
  name: "contact",
  initialState,
  reducers: {
    setConversation: (state, action: PayloadAction<Conversation[]>) => {
      state.conversations = sortConversationsByActionTime(action.payload);
    },
    addConversation: (state, action: PayloadAction<Conversation>) => {
      const exists = state.conversations.some((c) => c.name === action.payload.name);
      if (!exists) {
        state.conversations = [action.payload, ...state.conversations];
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
    },
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setIsCreateModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isCreateModalOpen = action.payload;
    },
  },
});
export const {
  setConversation,
  addConversation,
  setActiveTab,
  setSearchKeyword,
  setSelectedConversation,
  setIsLoading,
  setIsCreateModalOpen,
} = contactSlice.actions;

export default contactSlice.reducer;
