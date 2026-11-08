import React, {useMemo} from 'react';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setActiveTab, setSearchKeyword, setSelectedConversation, setIsCreateModalOpen} from '../../../store/slices/contactSlice';
import {ContactSkeleton} from './ContactSkeleton';
import type {Conversation} from '../types/chat';
import {ConversationItem} from './ConversationItem';

export const Sidebar: React.FC = () => {
    const dispatch = useAppDispatch();
    const {conversations, activeTab, searchKeyword, selectedConversation, isLoading} = useAppSelector((state) => state.contact);

    const filteredConversations = useMemo(() => {
        return conversations.filter((conversation) => { 
            //theo tab all, cá nhân, nhóm
            let matchesTab = true;
            if (activeTab === 'personal') {
                matchesTab = conversation.type === 0;
            } else if (activeTab === 'group') {
                matchesTab = conversation.type === 1;
            }
            //theo từ khóa tìm kiếm
            const matchesSearch = searchKeyword === '' || conversation.name.toLowerCase().includes(searchKeyword.toLowerCase());
            return matchesTab && matchesSearch;
        });
    }, [conversations, activeTab, searchKeyword]);
}