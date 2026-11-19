import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../hooks/useTheme';
import { logoutSuccess } from '../../../store/slices/authSlice';
import { websocketService } from './../../../services/websocket/websocket';
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { selectConversation } from "../../../store/slices/chatSlice";
import {
  addConversation,
  setActiveTab,
  setIsCreateModalOpen,
  setSearchKeyword,
} from "../../../store/slices/contactSlice";
import type { Conversation, TabType } from "../types/chat";

export const useSidebar = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {i18n} =useTranslation();
  const {theme, toggleTheme} = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const { activeTab, searchKeyword, conversations, isLoading } = useAppSelector((state) => state.contact);
  const { activeConversationId } = useAppSelector(
    (state) => state.chat,
  );
  useEffect (() => {
  const handleClickOutside = (event: MouseEvent) =>{
  if ( settingsRef.current && !settingsRef.current.contains(event.target as Node) )
  {
  setIsSettingsOpen(false);
  }
  };
  document.addEventListener("mousedown", handleClickOutside);
  return()=> document.removeEventListener("mousedown",handleClickOutside); }, []);

  useEffect (()=> {
    const handleLogoutResponse = () => {
      setIsLoggingOut(false);
      dispatch(logoutSuccess());
      navigate("/login");
    };
    websocketService.on("LOGOUT",handleLogoutResponse); 
    return() =>{
      websocketService.off("LOGOUT",handleLogoutResponse);

    };
  },[dispatch, navigate]);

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
    const handleStartNewChat = ()=>{
      const targetUser = searchKeyword.trim();
      if(!targetUser) return;
      //kiểm tra tk tồn tại k
        const handleCheckResponse = (response:any)=> {
          if (response?.event ==="CHECK_USER_EXIST" && response?.status === "success") {
            websocketService.off("CHECK_USER_EXIST",handleCheckResponse);
  
            const isExist = response?.data?.status === true;
            if(isExist) {
              dispatch(
                addConversation({
                  name: targetUser,
                  type:0,
                  actionTime: new Date().toISOString(),
        })
       );
    dispatch(selectConversation(targetUser));
    dispatch(setSearchKeyword(""));
  } else {
    alert(`Tài khoản"${targetUser} không tồn tại`)
  }
            }
          };
          websocketService.on("CHECK_USER_EXIST", handleCheckResponse);
          websocketService.send("CHECK_USER_EXIST",{user: targetUser});
        };
    const toggleLanguage = () => {
      const nextLang = i18n.language?.startsWith ("en") ? "vi" :"en";
      i18n.changeLanguage(nextLang);
    };
    const handleLogout = () => {
      setIsSettingsOpen(false);
      setIsLoggingOut (true);

    const sent = websocketService.send("LOGOUT");
    dispatch(logoutSuccess());
    setIsLoggingOut(false);
    navigate("/login");
    };
  return {
    activeTab,
    activeConversationId,
    counts,
    filteredConversations,
    isLoading,
    isLoggingOut,
    searchKeyword,
    theme,
    currentLanguage: i18n.language,
    isSettingsOpen,
    settingsRef,
    createRoom: () => dispatch(setIsCreateModalOpen(true)),
    selectTab: (tab: TabType) => dispatch(setActiveTab(tab)),
    selectConversation: (payload: string | Conversation) => {
      const name = typeof payload === "string" ? payload : payload.name;
      dispatch(selectConversation(name));
    },
    updateSearchKeyword: (keyword: string) =>
      dispatch(setSearchKeyword(keyword)), 
    handleStartNewChat,
    toggleSettings: () => setIsSettingsOpen((prev) =>!prev),
    toggleTheme,
    toggleLanguage,
    handleLogout
  };
};
