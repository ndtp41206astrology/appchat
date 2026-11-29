import {useTranslation} from 'react-i18next';
import {useTheme} from '../../../hooks/useTheme';
import {logoutSuccess} from '../../../store/slices/authSlice';
import {websocketService} from './../../../services/websocket/websocket';
import {useEffect, useMemo, useRef, useState} from "react";
import {useNavigate} from 'react-router-dom';
import {useAppDispatch, useAppSelector} from "../../../store/hooks";
import {selectConversation} from "../../../store/slices/chatSlice";
import {
    addConversation,
    markConversationRead,
    setActiveTab,
    setSearchKeyword,
    setSelectedConversation,
} from "../../../store/slices/contactSlice";
import type {Conversation, TabType} from "../types/chat";
import type {WsResponsePayload} from "../../../services/websocket/types.ts";

export const useSidebar = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const {i18n} = useTranslation();
    const {theme, toggleTheme} = useTheme();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isCreatingRoom, setIsCreatingRoom] = useState(false);
    const settingsRef = useRef<HTMLDivElement>(null);
    const {activeTab, searchKeyword, conversations, isLoading} = useAppSelector((state) => state.contact);
    const {activeConversationId} = useAppSelector(
        (state) => state.chat,
    );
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
    const createRoom = () => {
        const roomName = searchKeyword.trim();
        if (!roomName || isCreatingRoom) {
            if (!roomName) {
                alert("Vui lòng nhập tên phòng vào ô tìm kiếm trước.");
            }
            return;
        }

        setIsCreatingRoom(true);

        const handleCreateRoomResponse = (response: any) => {
            const payload = response?.data?.event ? response.data : response;
            if (payload?.event !== "CREATE_ROOM") return;

            websocketService.off("CREATE_ROOM", handleCreateRoomResponse);
            setIsCreatingRoom(false);

            if (payload?.status === "success") {
                const createdName = payload?.data?.name || roomName;
                const createConv: Conversation ={
                    name: createdName,
                    type:1,
                    actionTime: new Date().toISOString(),
                    unreadCount: 0,
                };
                dispatch(addConversation(createConv));
                dispatch(selectConversation(createdName));
                dispatch(setSelectedConversation(createConv));
                dispatch(setSearchKeyword(""));
            } else {
                alert(payload?.mes || "Không thể tạo phòng (phòng đã tồn tại hoặc lỗi).");
            }
        };

        websocketService.on("CREATE_ROOM", handleCreateRoomResponse);

        const sent = websocketService.send("CREATE_ROOM", {name: roomName});
        if (!sent) {
            websocketService.off("CREATE_ROOM", handleCreateRoomResponse);
            setIsCreatingRoom(false);
            alert("Không thể kết nối máy chủ WebSocket.");
            return;
        }

        window.setTimeout(() => {
            websocketService.off("CREATE_ROOM", handleCreateRoomResponse);
            setIsCreatingRoom((prev) => {
                if (prev) {
                    alert("Hết thời gian chờ phản hồi từ máy chủ.");
                }
                return false;
            });
        }, 10000);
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
        createRoom,
        selectTab: (tab: TabType) => dispatch(setActiveTab(tab)),
        selectConversation: handleSelectConversation,
        updateSearchKeyword: (keyword: string) =>
            dispatch(setSearchKeyword(keyword)),
        handleStartNewChat,
        toggleSettings: () => setIsSettingsOpen((prev) => !prev),
        toggleTheme,
        toggleLanguage,
        handleLogout
    };
};
