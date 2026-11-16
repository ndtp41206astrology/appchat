import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store/ index';
import { appendMessage, selectConversation } from '../../../store/slices/chatSlice';
import type { ChatMessage } from '../types/chat';
import {websocketService} from "../../../services/websocket/websocket";

export const useChat = () => {
  const dispatch = useDispatch<AppDispatch>();

  const{conversations} = useSelector((state:RootState) => state.contact);

  const { activeConversationId, messages, isLoading, isLoadingOlder } = useSelector(
    (state: RootState) => state.chat
  );

  const currentUsername = useSelector((state: RootState) => state.auth.user?.username || '');

  const conversationIndex = conversations.findIndex((item) => item.name === activeConversationId);
  const conversation = conversations[conversationIndex];

  const handleSelectConversation = (name: string) => {
    dispatch(selectConversation(name));
  };

  const handleSendMessage = (text: string) => {
    if (!conversation) return;

    websocketService.send("SEND_CHAT", {
      type: conversation.type == 1? "room" :"people",
      to: conversation.name,
      mes: text,
    });

    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      name: currentUsername,
      to: conversation.name,
      mes: text,
      createAt: new Date().toISOString(),
      type: conversation.type,
    };

    dispatch(appendMessage(message));
    websocketService.send("GET_USER_LIST");
  };

  return {
    conversations,
    activeConversationId,
    messages,
    isLoading,
    isLoadingOlder,
    currentUsername,
    conversation,
    conversationIndex,
    handleSelectConversation,
    handleSendMessage,
  };
};