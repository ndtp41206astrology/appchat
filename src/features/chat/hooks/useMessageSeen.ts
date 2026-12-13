import { useEffect, useRef } from "react";
import type { ChatMessage } from "../types/chat";
import { websocketService } from "../../../services/websocket/websocket";

import {
    createSeenMessage,
    getSeenMessageId,
} from "../utils/messageSeen";

import { isCallHistory } from "../utils/callHistory";

export const useMessageSeen = (
    messages: ChatMessage[],
    currentUsername: string,
    conversationName: string,
    enabled: boolean,
) => {
    const lastSeenRef = useRef("");

    useEffect(() => {
        if (!enabled || !currentUsername || !conversationName) return;

        const latestMessage = [...messages]
            .reverse()
            .find((message) =>
                message.type === 0 &&
                message.name === conversationName &&
                message.to === currentUsername &&
                !message.isRecalled &&
                !message.mes.startsWith("[SYSTEM]") &&
                !isCallHistory(message.mes)
            );

        if (!latestMessage) return;

        const messageId = getSeenMessageId(latestMessage);

        const seenKey =
            `${currentUsername}-${conversationName}-${messageId}`;

        if (lastSeenRef.current === seenKey) return;

        const element = document.getElementById(
            `chat-message-${encodeURIComponent(String(latestMessage.id))}`
        );

        if (!element) return;

        let isVisible = false;

        const sendSeen = () => {
            if (!isVisible) return;
            if (document.visibilityState !== "visible") return;
            if (lastSeenRef.current === seenKey) return;

            const sent = websocketService.send("SEND_CHAT", {
                type: "people",
                to: conversationName,
                mes: createSeenMessage(messageId),
            });

            if (sent) {
                lastSeenRef.current = seenKey;
            }
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;
                sendSeen();
            },
            { threshold: 0 }
        );

        observer.observe(element);

        window.addEventListener("focus", sendSeen);

        document.addEventListener(
            "visibilitychange",
            sendSeen
        );

        return () => {
            observer.disconnect();

            window.removeEventListener("focus", sendSeen);

            document.removeEventListener(
                "visibilitychange",
                sendSeen
            );
        };
    }, [
        messages,
        currentUsername,
        conversationName,
        enabled,
    ]);
};