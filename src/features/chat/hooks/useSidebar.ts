import {useTranslation} from 'react-i18next';
import {useTheme} from '../../../hooks/useTheme';
import {logoutSuccess} from '../../../store/slices/authSlice';
import {websocketService} from './../../../services/websocket/websocket';
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useNavigate} from 'react-router-dom';
import {useAppDispatch, useAppSelector} from "../../../store/hooks";
import {appendMessage,selectConversation} from "../../../store/slices/chatSlice";
import {
    addConversation,
    markConversationRead,
    setActiveTab,
    setSearchKeyword,
    setSelectedConversation,
} from "../../../store/slices/contactSlice";
import type {ChatMessage, Conversation, TabType} from "../types/chat";
import type {WsResponsePayload} from "../../../services/websocket/types.ts";

export function formatConversationPreview (raw:string, t:(key:string)=>string,) {
    if(!raw) return "";
    if(raw.startsWith("[STICKER]")) {
        return t("chat.preview_sticker");
    }
    const cleanedSystem = raw.replace(/^(?:\[SYSTEM\]\s*)+/i, "").trim();
    if (cleanedSystem !== raw.trim()) {
        return cleanedSystem;
    }
    return raw;
}

export const useSidebar = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const {t, i18n} = useTranslation();
    const {theme, toggleTheme} = useTheme();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isCreateRoomModalOpen, setIsCreateRoomModalOpen] = useState(false);
    const [newRoomName, setNewRoomName] = useState("");
    const [createRoomError, setCreateRoomError] = useState<string | null>(null);
    const [isCreatingRoom, setIsCreatingRoom] = useState(false);
    const [isJoiningRoom, setIsJoiningRoom] = useState(false);
    const [joinRoomName, setJoinRoomName] = useState("");
    const [isJoinRoomModalOpen, setIsJoinRoomModalOpen] = useState(false)
    const [joinRoomError, setJoinRoomError] = useState<string | null>(null);
    const settingsRef = useRef<HTMLDivElement>(null);
    const {activeTab, searchKeyword, conversations, isLoading} = useAppSelector((state) => state.contact);
    const {activeConversationId} = useAppSelector((state) => state.chat);
    
    const currentUserName = useAppSelector((state) => state.auth.user?.username || '');
    const currentUserDisplayName = currentUserName.trim() || t('sidebar.settings');
    const currentUserInitials = useMemo(() => {
        const cleanName = currentUserDisplayName.trim();
        if (!cleanName) return '?';
        return cleanName.slice(0,2).toUpperCase();
    }, [currentUserDisplayName]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
                setIsSettingsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const handleLogoutResponse = (response: WsResponsePayload) => {
            setIsLoggingOut(false);

            if (response.status === "success") {
                dispatch(logoutSuccess());
                navigate("/login", {replace: true});
            } else {
                alert("Đăng xuất thất bại.");
            }
        };
        websocketService.on("LOGOUT", handleLogoutResponse);
        return () => {
            websocketService.off("LOGOUT", handleLogoutResponse);

        };
    }, [dispatch, navigate]);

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
    const handleSelectConversation = (payload: string | Conversation) =>{
        const targetObj = typeof payload === "string" ? conversations.find((c)=>c.name === payload)?? null : payload;
        const name = typeof payload === "string" ? payload: payload.name;

        dispatch(selectConversation(name));
        dispatch(setSelectedConversation(targetObj));
        dispatch(markConversationRead(name));
    }
    const handleStartNewChat = () => {
        const targetUser = searchKeyword.trim();
        if (!targetUser) return;
        //kiểm tra tk tồn tại k
        const handleCheckResponse = (response: any) => {
            if (response?.event === "CHECK_USER_EXIST" && response?.status === "success") {
                websocketService.off("CHECK_USER_EXIST", handleCheckResponse);

                const isExist = response?.data?.status === true;
                if (isExist) {
                    const newConv: Conversation= {
                            name: targetUser,
                            type: 0,
                            actionTime: new Date().toISOString(),
                            unreadCount: 0,
                    };
                    dispatch(addConversation(newConv));
                    dispatch(selectConversation(targetUser));
                    dispatch(setSelectedConversation(newConv));
                    dispatch(setSearchKeyword(""));
                } else {
                    alert(`Tài khoản"${targetUser} không tồn tại`)
                }
            }
        };
        websocketService.on("CHECK_USER_EXIST", handleCheckResponse);
        websocketService.send("CHECK_USER_EXIST", {user: targetUser});
    };
    const toggleLanguage = () => {
        const nextLang = i18n.language?.startsWith("en") ? "vi" : "en";
        i18n.changeLanguage(nextLang);
    };
    const handleLogout = () => {
        if (isLoggingOut) return;

        setIsSettingsOpen(false);
        setIsLoggingOut(true);

        const sent = websocketService.send("LOGOUT");

        if (!sent) {
            setIsLoggingOut(false);
            alert("Không kết nối được máy chủ.");
        }
    };

    const openCreateRoomModal = useCallback(() => {
        setNewRoomName("");
        setCreateRoomError(null);
        setIsCreateRoomModalOpen(true);
    }, []);

    const closeCreateRoomModal = useCallback(() => {
        if (isCreatingRoom) return;
        setIsCreateRoomModalOpen(false);
        setCreateRoomError(null);
        setNewRoomName("");
    }, [isCreatingRoom]);

    const updateNewRoomName = useCallback((value: string) => {
        setNewRoomName(value);
        setCreateRoomError(null);
    }, []);

    const submitCreateRoom = useCallback(
        (overrideName?: string) => {
            const roomName = (overrideName ?? newRoomName).trim();
            if (!roomName) {
                setCreateRoomError("Vui lòng nhập tên phòng chat.");
                return;
            }
            if (isCreatingRoom) return;

            setCreateRoomError(null);
            setIsCreatingRoom(true);

            let timeoutId: number | undefined;

            const cleanup = () => {
                websocketService.off("CREATE_ROOM", handleCreateRoomResponse);
                if (timeoutId !== undefined) {
                    window.clearTimeout(timeoutId);
                }
                setIsCreatingRoom(false);
            };

            const handleCreateRoomResponse = (response: any) => {
                const payload = response?.data?.event ? response.data : response;
                if (payload?.event !== "CREATE_ROOM") return;

                cleanup();

                if (payload?.status === "success") {
                    const createdName = payload?.data?.name || roomName;
                    const now = new Date().toISOString();
                    const cleanWelcomeText = `Chào mừng bạn đến với phòng chat "${createdName}"!`;
                    const systemWelcomeMessage = `[SYSTEM]${cleanWelcomeText}`;
                    
                    const createConv: Conversation = {
                        name: createdName,
                        type: 1,
                        actionTime: now,
                        unreadCount: 0,
                        lastMessage: cleanWelcomeText,
                    };

                    const optimisticWelcome: ChatMessage = { // gửi liền tn wlcome ngay khi tạo gr
                        id: -Date.now(),
                        name: currentUserName,
                        to: createdName,
                        mes: systemWelcomeMessage,
                        createAt:now,
                        type: 1,

                    }

                    dispatch(addConversation(createConv));
                    dispatch(selectConversation(createdName));
                    dispatch(setSelectedConversation(createConv));
                    dispatch(appendMessage({key:`1-${createdName}`, message: optimisticWelcome,}),);
                    setIsCreateRoomModalOpen(false);
                    setNewRoomName("");

                    window.setTimeout(()=> {
                        websocketService.send("SEND_CHAT",{
                            type: "room",
                            to:createdName,
                            mes:systemWelcomeMessage,
                        })
                    },400)

                } else {
                    setCreateRoomError(
                        payload?.mes || "Room Exist or Error",
                    );
                }
            };

            websocketService.on("CREATE_ROOM", handleCreateRoomResponse);

            const sent = websocketService.send("CREATE_ROOM", {name: roomName});
            if (!sent) {
                cleanup();
                setCreateRoomError("Không thể kết nối máy chủ WebSocket.");
                return;
            }

            timeoutId = window.setTimeout(() => {
                cleanup();
                setCreateRoomError("Hết thời gian chờ phản hồi từ máy chủ.");
            }, 10000);
        },
        [dispatch, isCreatingRoom, newRoomName],
    );

    const openJoinRoomModal = useCallback(() => {
        setJoinRoomName("");
        setJoinRoomError(null);
        setIsJoinRoomModalOpen(true);
    }, []);

    const closeJoinRoomModal = useCallback(() => {
        if (isJoiningRoom) return;
        setIsJoinRoomModalOpen(false);
        setJoinRoomError(null);
        setJoinRoomName("");
    }, [isJoiningRoom]);

    const updateJoinRoomName = useCallback((value: string) => {
        setJoinRoomName(value);
        setJoinRoomError(null);
    }, []);

    const submitJoinRoom = useCallback(
        (overrideName?: string) => {
            const roomName = (overrideName ?? joinRoomName).trim(); 
            if(!roomName) {
                setJoinRoomError("Vui lòng nhập tên phòng chat.");
                return;
            }
            if(isJoiningRoom) return;
            //ktra xem đã trong phòng 
            const existingRoom = conversations.find((c) => c.type === 1 && c.name.toLowerCase() === roomName.toLowerCase());
                if(existingRoom) {
                    dispatch(selectConversation(existingRoom.name));
                    dispatch(setSelectedConversation(existingRoom));
                    dispatch(markConversationRead(existingRoom.name));
                    setIsJoinRoomModalOpen(false);
                    setJoinRoomError(null);
                    setJoinRoomName("");
                    return;
                    }
            let timeoutId: number | undefined;

            const cleanup = () => {
                websocketService.off("JOIN_ROOM", handleJoinRoomResponse);
                if (timeoutId !== undefined) {
                    window.clearTimeout(timeoutId);
                }
                setIsJoiningRoom(false);
            };

            const handleJoinRoomResponse = (response: any) => {
                const payload = response?.data?.event ? response.data : response;
                if (payload?.event !== "JOIN_ROOM") return;
                cleanup();

                if (payload?.status === "success") {
                    const joinedName = payload?.data?.name || roomName;
                    const joinConv: Conversation = {
                        name: joinedName,
                        type: 1,
                        actionTime: new Date().toISOString(),
                        unreadCount: 0,
                    };
                    dispatch(addConversation(joinConv));
                    dispatch(selectConversation(joinedName));
                    dispatch(setSelectedConversation(joinConv));
                    setIsJoinRoomModalOpen(false);
                    setJoinRoomName("");
                } else {
                    setJoinRoomError(
                        payload?.mes || "Room Not Exist or Error");
                }
            };

            websocketService.on("JOIN_ROOM", handleJoinRoomResponse);

            const sent = websocketService.send("JOIN_ROOM", {name: roomName});  
            if(!sent) {
                cleanup();
                setJoinRoomError("Không thể kết nối máy chủ WebSocket.");
                return;
            }
            timeoutId = window.setTimeout(() => {
                cleanup();
                setJoinRoomError("Hết thời gian chờ phản hồi từ máy chủ.");
            }, 10000);
        },[dispatch, isJoiningRoom, joinRoomName],);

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
        isCreateRoomModalOpen,
        newRoomName,
        createRoomError,
        isCreatingRoom,
        openCreateRoomModal,
        closeCreateRoomModal,
        updateNewRoomName,
        submitCreateRoom,
        isJoinRoomModalOpen,
        joinRoomName,
        joinRoomError,
        isJoiningRoom,
        openJoinRoomModal,
        closeJoinRoomModal,
        updateJoinRoomName,
        submitJoinRoom,
        selectTab: (tab: TabType) => dispatch(setActiveTab(tab)),
        selectConversation: handleSelectConversation,
        updateSearchKeyword: (keyword: string) =>
            dispatch(setSearchKeyword(keyword)),
        handleStartNewChat,
        toggleSettings: () => setIsSettingsOpen((prev) => !prev),
        toggleTheme,
        toggleLanguage,
        handleLogout,
        currentUserName,
        currentUserDisplayName,
        currentUserInitials,
    };
};