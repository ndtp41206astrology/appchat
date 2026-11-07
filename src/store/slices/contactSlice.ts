import {createSlice} from '@reduxjs/toolkit'
import type {PayloadAction} from '@reduxjs/toolkit'
import type {Conversation, TabType } from '../../features/chat/types/chat'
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
    activeTab: 'all',
    searchKeyword: '',
    selectedConversation: null,
    isLoading: false,
    isCreateModalOpen: false,
};

export const contactSlice = createSlice({
    name: 'contact',
    initialState,
    reducers:{
        setConversation: (state, action: PayloadAction<Conversation[]>) => {
            state.conversations = action.payload;
        },
        setActiveTab: (state, action: PayloadAction<TabType>) => {
            state.activeTab = action.payload;
        },
        setSearchKeyword: (state, action: PayloadAction<string>) => {
            state.searchKeyword = action.payload;
        },
        setSelectedConversation: (state, action: PayloadAction<Conversation | null>) => {
            state.selectedConversation = action.payload;
        },
        setIsLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setIsCreateModalOpen: (state, action: PayloadAction<boolean>) => {
            state.isCreateModalOpen = action.payload;
        }
    },
});
export const { setConversation,setActiveTab, setSearchKeyword, setSelectedConversation, setIsLoading, setIsCreateModalOpen } = contactSlice.actions;

export default contactSlice.reducer;