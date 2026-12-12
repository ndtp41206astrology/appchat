import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/ index";
import type { CallSession, CallStatus } from "../types/call";
import type { WsResponsePayload } from "../../../services/websocket/types";
import { websocketService } from "../../../services/websocket/websocket";
import { normalizeIncomingMessage } from "../utils/normalizeIncomingMessage";
import {parseCallSignal, readParts, sendCallSignal} from "../utils/callSignal";
import { useMediaStream } from "./useMediaStream";

export const useVideoCall = () => {
    const [callStatus, setCallStatus] = useState<CallStatus>("idle");
    const [callUsername, setCallUsername] = useState("");
    const [callError, setCallError] = useState("");

    const callRef = useRef<CallSession | null>(null);
    const statusRef = useRef<CallStatus>("idle");

    const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

    const peerRef = useRef<RTCPeerConnection | null>(null);


    const [remoteStream, setRemoteStream] =
        useState<MediaStream | null>(null);

    const currentUsername = useSelector(
        (state: RootState) => state.auth.user?.username || "",
    );

    const { blockedUsers, blockedBy } = useSelector(
        (state: RootState) => state.contact,
    );

    const {
        localStream,
        startMedia,
        stopMedia,
        mediaError,
        isOpening,
    } = useMediaStream();

    const updateStatus = useCallback((status: CallStatus) => {
        statusRef.current = status;
        setCallStatus(status);
    }, []);

    const resetCall = useCallback(() => {
        const peer = peerRef.current;

        peerRef.current = null;

        if (peer) {
            peer.onicecandidate = null;
            peer.ontrack = null;
            peer.onconnectionstatechange = null;

            peer.close();
        }

        pendingCandidates.current = [];
        signalParts.current.clear();

        setRemoteStream(null);
        stopMedia();

        callRef.current = null;

        setCallUsername("");
        updateStatus("idle");
    }, [stopMedia, updateStatus]);

    // Thiết lập WebRTC
    const createPeerConnection = useCallback(
        (stream: MediaStream, call: CallSession) => {
            const peer = new RTCPeerConnection({
                iceServers: [
                    {
                        urls: "stun:stun.l.google.com:19302",
                    },
                ],
            });

            peerRef.current = peer;

            peer.oniceconnectionstatechange = () => {
                console.log("ICE State:", peer.iceConnectionState);
            };

            peer.onsignalingstatechange = () => {
                console.log("Signaling State:", peer.signalingState);
            };

            peer.onicegatheringstatechange = () => {
                console.log("ICE Gathering:", peer.iceGatheringState);
            };

            // Đưa camera và micro của mình vào kết nối
            stream.getTracks().forEach((track) => {
                peer.addTrack(track, stream);
            });

            // Nhận video và âm thanh từ đối phương
            peer.ontrack = (event) => {
                if (peerRef.current !== peer) return;

                const stream = event.streams[0];

                if (stream) {
                    setRemoteStream(stream);
                }
                console.log("Nhận được track:", event.track.kind);
            };

            // Gửi thông tin mạng cho đối phương
            peer.onicecandidate = (event) => {
                if (!event.candidate || peerRef.current !== peer) return;

                const sent = sendCallSignal(
                    call.username,
                    call.callId,
                    "ice",
                    {
                        candidate: event.candidate.toJSON(),
                    },
                );

                if (!sent) {
                    setCallError("Không thể gửi thông tin kết nối.");
                    resetCall();
                }
            };

            // Theo dõi trạng thái kết nối
            peer.onconnectionstatechange = () => {
                if (peerRef.current !== peer) return;

                if (peer.connectionState === "connected") {
                    updateStatus("connected");
                }

                if (peer.connectionState === "failed") {
                    setCallError("Kết nối cuộc gọi thất bại.");

                    sendCallSignal(
                        call.username,
                        call.callId,
                        "end",
                    );

                    resetCall();
                }
                console.log("Connection State:", peer.connectionState);
            };

            return peer;
        },
        [resetCall, updateStatus],
    );

    const addPendingCandidates = async (
        peer: RTCPeerConnection,
    ) => {
        const candidates = pendingCandidates.current;

        pendingCandidates.current = [];

        for (const candidate of candidates) {
            if (peerRef.current !== peer) return;

            await peer.addIceCandidate(candidate);
        }
    };

    const signalParts = useRef(new Map<string, string[]>());

    const isBlocked = useCallback((username: string) => {
        return [...blockedUsers, ...blockedBy].some(
            (user) => user.toLowerCase() === username.toLowerCase(),
        );
    }, [blockedUsers, blockedBy]);

    // Bắt đầu gọi
    const startCall = async (username: string) => {
        if (!username || callRef.current) return;

        setCallError("");

        if (isBlocked(username)) {
            setCallError("Không thể gọi người dùng này.");
            return;
        }

        const callId = crypto.randomUUID();

        callRef.current = { callId, username };

        const stream = await startMedia();

        if (callRef.current?.callId !== callId) return;

        if (!stream) {
            resetCall();
            return;
        }

        try {
            createPeerConnection(stream, {
                callId,
                username,
            });
        } catch {
            setCallError("Không thể khởi tạo cuộc gọi.");
            resetCall();
            return;
        }

        const sent = sendCallSignal(username, callId, "invite");

        if (!sent) {
            setCallError("Không thể kết nối đến máy chủ.");
            resetCall();
            return;
        }

        setCallUsername(username);
        updateStatus("calling");
    };

    // Chấp nhận cuộc gọi
    const acceptCall = async () => {
        const call = callRef.current;

        if (!call || statusRef.current !== "incoming" || isOpening)
            return;

        const stream = await startMedia();

        if (callRef.current?.callId !== call.callId) return;

        if (!stream) {
            sendCallSignal(call.username, call.callId, "reject");
            resetCall();
            return;
        }

        try {
            createPeerConnection(stream, call);
        } catch {
            sendCallSignal(call.username, call.callId, "reject");
            setCallError("Không thể khởi tạo cuộc gọi.");
            resetCall();
            return;
        }

        const sent = sendCallSignal(
            call.username,
            call.callId,
            "accept",
        );

        if (!sent) {
            setCallError("Không thể nhận cuộc gọi.");
            resetCall();
            return;
        }

        updateStatus("connecting");
    };

    // Từ chối cuộc gọi
    const rejectCall = () => {
        const call = callRef.current;

        if (!call) return;

        sendCallSignal(call.username, call.callId, "reject");
        resetCall();
    };

    // Hủy hoặc kết thúc cuộc gọi
    const endCall = () => {
        const call = callRef.current;

        if (!call) return;

        const action =
            statusRef.current === "calling" ? "cancel" : "end";

        sendCallSignal(call.username, call.callId, action);

        resetCall();
    };

    // Nhận tín hiệu WebSocket
    useEffect(() => {
        if (!currentUsername) return;

        const handleCallSignal = async(res: WsResponsePayload<unknown>) => {
            if (res.status !== "success") return;

            const message = normalizeIncomingMessage(res.data);

            if (!message || message.type !== 0) return;
            if (message.to !== currentUsername) return;
            if (message.name === currentUsername) return;

            const activeCall = callRef.current;

            if (
                message.mes.startsWith("__appchat_call__:part:") &&
                activeCall?.username !== message.name
            ) {
                return;
            }

            const text = readParts(
                message.mes,
                signalParts.current,
            );

            if (!text) return;

            const signal = parseCallSignal(text);

            if (!signal) return;

            console.log("📥 Nhận tín hiệu:", signal.action);

            const { action, callId, createdAt } = signal;

            if (action === "invite") {
                if (Math.abs(Date.now() - createdAt) > 30000)
                    return;

                if (isBlocked(message.name)) return;

                if (callRef.current?.callId === callId) return;

                if (callRef.current) {
                    sendCallSignal(message.name, callId, "busy");
                    return;
                }

                callRef.current = {
                    callId,
                    username: message.name,
                };

                setCallError("");
                setCallUsername(message.name);
                updateStatus("incoming");

                return;
            }

            const call = callRef.current;

            if (!call || call.callId !== callId) return;
            if (call.username !== message.name) return;

            const peer = peerRef.current;

            try {
                switch (action) {
                    case "accept": {
                        if (!peer || statusRef.current !== "calling") return;

                        updateStatus("connecting");

                        const offer = await peer.createOffer();

                        if (peerRef.current !== peer) return;

                        await peer.setLocalDescription(offer);

                        if (peerRef.current !== peer) return;

                        const sent = sendCallSignal(
                            call.username,
                            call.callId,
                            "offer",
                            { description: offer },
                        );

                        if (!sent) throw new Error("Send offer failed");

                        break;
                    }

                    case "offer": {
                        if (!peer || !signal.description) return;
                        if (statusRef.current !== "connecting") return;
                        if (peer.signalingState !== "stable") return;
                        if (peer.remoteDescription) return;

                        await peer.setRemoteDescription(signal.description);

                        if (peerRef.current !== peer) return;

                        await addPendingCandidates(peer);

                        const answer = await peer.createAnswer();

                        if (peerRef.current !== peer) return;

                        await peer.setLocalDescription(answer);

                        if (peerRef.current !== peer) return;

                        const sent = sendCallSignal(
                            call.username,
                            call.callId,
                            "answer",
                            { description: answer },
                        );

                        if (!sent) throw new Error("Send answer failed");

                        break;
                    }

                    case "answer": {
                        if (!peer || !signal.description) return;

                        if (peer.signalingState !== "have-local-offer")
                            return;

                        await peer.setRemoteDescription(signal.description);

                        if (peerRef.current !== peer) return;

                        await addPendingCandidates(peer);

                        break;
                    }

                    case "ice": {
                        if (!peer || !signal.candidate) return;

                        if (!peer.remoteDescription) {
                            pendingCandidates.current.push(signal.candidate);
                            return;
                        }

                        await peer.addIceCandidate(signal.candidate);

                        break;
                    }

                    case "reject":
                        setCallError("Người nhận đã từ chối cuộc gọi.");
                        resetCall();
                        break;

                    case "busy":
                        setCallError("Người nhận đang bận.");
                        resetCall();
                        break;

                    case "cancel":
                    case "end":
                        resetCall();
                        break;
                }
            } catch (error) {
                if (callRef.current?.callId !== call.callId) return;

                console.error("WebRTC error:", error);

                setCallError("Không thể kết nối cuộc gọi video.");

                sendCallSignal(call.username, call.callId, "end");

                resetCall();
            }
        };

        websocketService.on("SEND_CHAT", handleCallSignal);

        return () => {
            websocketService.off("SEND_CHAT", handleCallSignal);
        };
    }, [currentUsername, isBlocked, resetCall, updateStatus]);

    // Tự động kết thúc nếu không có người trả lời
    useEffect(() => {
        if (callStatus !== "calling" && callStatus !== "incoming")
            return;

        const timer = window.setTimeout(() => {
            const call = callRef.current;

            if (!call) return;

            if (callStatus === "calling") {
                sendCallSignal(call.username, call.callId, "cancel");
                setCallError("Không có người trả lời.");
            }

            resetCall();
        }, 30000);

        return () => window.clearTimeout(timer);
    }, [callStatus, resetCall]);

    // Thời gian chờ kết nối
    useEffect(() => {
        if (callStatus !== "connecting") return;

        const timer = window.setTimeout(() => {
            const call = callRef.current;

            if (!call || statusRef.current !== "connecting") return;

            sendCallSignal(call.username, call.callId, "end");

            setCallError("Quá thời gian kết nối cuộc gọi.");

            resetCall();
        }, 20000);

        return () => window.clearTimeout(timer);
    }, [callStatus, resetCall]);

    //Giải phóng kết nối
    useEffect(() => {
        return () => {
            const peer = peerRef.current;

            peerRef.current = null;
            callRef.current = null;
            pendingCandidates.current = [];

            peer?.close();
        };
    }, []);

    return {
        localStream,
        remoteStream,
        callStatus,
        callUsername,
        callError,
        mediaError,
        isOpening,
        startCall,
        acceptCall,
        rejectCall,
        endCall,
    };
};