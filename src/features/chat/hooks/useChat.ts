import {useDispatch, useSelector} from "react-redux";
import type {AppDispatch, RootState} from "../../../store/ index";
import {
    appendMessage,
    prependMessages,
    selectConversation,
    setLoading,
    setLoadingOlder,
    setMessages,
} from "../../../store/slices/chatSlice";
import { markConversationRead, setSelectedConversation, syncConversationActivity } from "../../../store/slices/contactSlice.ts";
import type {ChatAttachment, ChatMessage, RoomMember} from "../types/chat";
import {websocketService} from "../../../services/websocket/websocket";
import {useEffect, useRef, useState} from "react";
import type {WsResponsePayload} from "../../../services/websocket/types.ts";
import {normalizeIncomingMessage} from "../utils/normalizeIncomingMessage.ts";

const EMPTY_MESSAGES: ChatMessage[] = [];

export const useChat = () => {
    const dispatch = useDispatch<AppDispatch>();

    const {conversations} = useSelector((state: RootState) => state.contact);

    const {
        activeConversationId,
        messagesByConversation,
        isLoading,
        isLoadingOlder,
        page,
        hasMore,
    } = useSelector((state: RootState) => state.chat);

    const currentUsername = useSelector(
        (state: RootState) => state.auth.user?.username || "",
    );

    const conversationIndex = conversations.findIndex(
        (item) => item.name === activeConversationId,
    );
    const conversation = conversations[conversationIndex];

    const activeKey = conversation
        ? `${conversation.type}-${conversation.name}`
        : null;

    const messages = activeKey
        ? messagesByConversation[activeKey] ?? EMPTY_MESSAGES
        : EMPTY_MESSAGES;

    const messagesByConversationRef = useRef(messagesByConversation);
    messagesByConversationRef.current = messagesByConversation;

    const conversationName = conversation?.name;
    const conversationType = conversation?.type;
    const historyEvent =
        conversationType === 1 ? "GET_ROOM_CHAT_MES" : "GET_PEOPLE_CHAT_MES";

    const pendingPage = useRef<{
        event: string;
        key: string;
        page: number;
        cancelled: boolean;
    }>(null);

    const [historyError, setHistoryError] = useState("");
    const [sendError, setSendError] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [roomMembers, setRoomMembers] = useState<Record<string, RoomMember[]>>({});

    useEffect(() => {
        setHistoryError("");
        const loadFirstPage = () => {
            console.log(
                "Tải lịch sử:",
                conversationName,
                conversationType,
                historyEvent,
            );

            if (!conversationName || !activeKey) return;

            dispatch(setLoading(true));
            pendingPage.current = {event: historyEvent, page: 1, key: activeKey, cancelled: false};

            const sent = websocketService.send(historyEvent, {
                name: conversationName,
                page: 1,
            });

            if (!sent) {
                pendingPage.current = null;
                dispatch(setLoading(false));
                setHistoryError("Chưa kết nối được với máy chủ.");
            }
            
        };

        const handleHistoryResponse = (
            res: WsResponsePayload<
                ChatMessage[] | { chatData: ChatMessage[] ; chatMess?:ChatMessage[] ; user?: RoomMember[]; userList?: RoomMember[] }
            >,
        ) => {
            const request = pendingPage.current;
            if (!request || request.event !== res.event) return;

            pendingPage.current = null;

            if (request.cancelled) {
                loadFirstPage();
                return;
            }

            const rawMessages = Array.isArray(res.data) ? res.data : res.data?.chatData ?? res.data?.chatMess;

            if (res.status !== "success" || !Array.isArray(rawMessages)) {
                dispatch(setLoading(false));
                dispatch(setLoadingOlder(false));
                setHistoryError("Không tải được lịch sử tin nhắn.");
                return;
            }
            if (res.event === "GET_ROOM_CHAT_MES" && !Array.isArray(res.data)) {
            const roomUsers = Array.isArray(res.data?.userList) ? res.data.userList : Array.isArray(res.data?.user) ? res.data.user : null;

            if (roomUsers) {
                setRoomMembers((prev) => ({
                ...prev,
                [request.key]: roomUsers,
        }));
        }
    }

            const history: ChatMessage[] = [];

            for (const item of rawMessages) {
                const message = normalizeIncomingMessage(item);

                if (message) {
                    history.push(message);
                }
            }

            if (request.page === 1) {
                dispatch(setMessages({key: request.key, messages: history}));
            } else {
                dispatch(prependMessages({key: request.key, messages: history}));
            }
        };

        websocketService.on("GET_PEOPLE_CHAT_MES", handleHistoryResponse);
        websocketService.on("GET_ROOM_CHAT_MES", handleHistoryResponse);

        if (!pendingPage.current) {
            loadFirstPage();
        } else if (conversationName && conversationType === 0) {
            dispatch(setLoading(true));
        }

        return () => {
            if (pendingPage.current) {
                pendingPage.current.cancelled = true;
            }
            websocketService.off("GET_PEOPLE_CHAT_MES", handleHistoryResponse);
            websocketService.off("GET_ROOM_CHAT_MES", handleHistoryResponse);
        };
    }, [activeKey, conversationName, conversationType, dispatch, retryCount]);

    useEffect(() => {
        if (!currentUsername) return;

        const handleIncomingMessage = (res: WsResponsePayload<unknown>) => {
            if (res.status === "error") {
                setSendError(
                    res.mes === "You are not in this room!"
                        ? "Bạn chưa tham gia nhóm này."
                        : "Không thể gửi tin nhắn. Vui lòng thử lại.",
                );
                return;
            }
            if (res.status !== "success") return;
            const message = normalizeIncomingMessage(res.data);
            if (!message) return;

            let name: string;

            if (message.type === 1 || message.name === currentUsername) {
                name = message.to;
            } else if (message.to === currentUsername) {
                name = message.name;
            } else {
                return;
            }

            const key = `${message.type}-${name}`;
            const cachedMessages = messagesByConversationRef.current[key] ?? EMPTY_MESSAGES;


            const echoesOptimisticMessage =
                message.name === currentUsername &&
                cachedMessages.some(
                    (localMessage) =>
                        typeof localMessage.id === "number" &&
                        localMessage.id < 0 &&
                        localMessage.name === message.name &&
                        localMessage.to === message.to &&
                        localMessage.mes === message.mes &&
                        JSON.stringify(localMessage.attachments ?? []) ===
                        JSON.stringify(message.attachments ?? []),
                );
            if (!echoesOptimisticMessage) {
                console.log("Nhận tin nhắn:", key, message);
                dispatch(appendMessage({key, message}));
            }
            dispatch (syncConversationActivity({
                message,
                currentUsername,
                activeConversationName:activeConversationId,
                fallbackKey: name,
            }),
            );
        };

        websocketService.on("SEND_CHAT", handleIncomingMessage);
        return () => websocketService.off("SEND_CHAT", handleIncomingMessage);
    }, [activeConversationId, currentUsername, dispatch]);

    useEffect(() => {
        if (!conversationName || !activeKey || conversationType !== 1) return;

        const syncRoomMembers = (
            res: WsResponsePayload<{
                name?: string;
                user?: RoomMember[];
                userList?: RoomMember[];
            }>,
            isLeaveEvent: boolean,
        ) => {
            if (res.status !== "success") return;

            const roomName = res.data?.name;
            if (roomName && roomName !== conversationName) return;

            const members = Array.isArray(res.data?.userList)
                ? res.data.userList
                : Array.isArray(res.data?.user)
                  ? res.data.user
                  : null;

            if (members && !isLeaveEvent) {
                setRoomMembers((prev) => ({
                    ...prev,
                    [activeKey]: members,
                }));
                return;
            }

            if (!pendingPage.current) {
                websocketService.send("GET_ROOM_CHAT_MES", {
                    name: conversationName,
                    page: 1,
                });
            }
        };

        const handleJoinRoom = (
            res: WsResponsePayload<{
                name?: string;
                user?: RoomMember[];
                userList?: RoomMember[];
            }>,
        ) => syncRoomMembers(res, false);
    

        const handleOutRoom = (
            res: WsResponsePayload<{
                name?: string;
                user?: RoomMember[];
                userList?: RoomMember[];
            }>,
        ) => syncRoomMembers(res, true);

        websocketService.on("JOIN_ROOM", handleJoinRoom);
        websocketService.on("OUT_ROOM", handleOutRoom);

        return () => {
            websocketService.off("JOIN_ROOM", handleJoinRoom);
            websocketService.off("OUT_ROOM", handleOutRoom);
        };
    }, [activeKey, conversationName, conversationType]);

    const loadOlderMessages = () => {
        if (!conversationName || !activeKey) return;
        if (page < 1 || !hasMore || pendingPage.current !== null) return;

        const nextPage = page + 1;
        setHistoryError("");

        pendingPage.current = {
            event: historyEvent,
            key: activeKey,
            page: nextPage,
            cancelled: false,
        };
        const sent = websocketService.send(historyEvent, {
            name: conversationName,
            page: nextPage,
        });
        if (!sent) {
            pendingPage.current = null;
            setHistoryError("Chưa kết nối được với máy chủ.");
            return;
        }
        dispatch(setLoadingOlder(true));
    };

    const retryHistory = () => {
        if (page > 0) {
            loadOlderMessages();
        } else {
            setRetryCount((count) => count + 1);
        }
    };

    const handleSelectConversation = (name: string) => {
        const targetObj = conversations.find((c) => c.name === name) ?? null;
        dispatch(setSelectedConversation(targetObj));
        dispatch(selectConversation(name));
        dispatch(markConversationRead(name));
    };

    const currentRoomMembers = activeKey &&conversation?.type === 1 ? roomMembers[activeKey]: undefined; //tạo một bộ lọc kiểu, chỉ khi active là true thì ts mới thu hẹp kiểu dữ liệu là String, nếu không thì vẫn là string | null theo activeKey

    const handleSendMessage = (
        text: string,
        attachments: ChatAttachment[] = [],
    ) => {
        if (!conversation || !activeKey) return false;

        let content = text;

        if (attachments.length > 0) {
            content = JSON.stringify({
                text: text,
                attachments: attachments,
            });
        }

        const sent = websocketService.send("SEND_CHAT", {
            type: conversation.type == 1 ? "room" : "people",
            to: conversation.name,
            mes: content,
        });
        if (!sent) return false;

        const message: ChatMessage = {
            id: -Date.now(),
            name: currentUsername,
            to: conversation.name,
            mes: text,
            createAt: new Date().toISOString(),
            type: conversation.type,
            ...(attachments.length ? {attachments} : {}),
        };

        dispatch(appendMessage({key: activeKey, message}));
        dispatch(syncConversationActivity({
            message,
            currentUsername,
            activeConversationName: activeConversationId,
            fallbackKey:conversation.name,
        }),
    );
        websocketService.send("GET_USER_LIST");
        return true;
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
        loadOlderMessages,
        historyError,
        retryHistory,
        sendError,
        roomMembers: currentRoomMembers,
    };
};
