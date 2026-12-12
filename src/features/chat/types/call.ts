export type CallStatus =
    | "idle"
    | "calling"
    | "incoming"
    | "connecting"
    | "connected";

export type CallAction =
    | "invite"
    | "accept"
    | "reject"
    | "cancel"
    | "busy"
    | "end"
    | "offer"
    | "answer"
    | "ice"
    | "media_error"
    | "camera_on"
    | "camera_off";

export type CallHistoryStatus =
    | "completed"
    | "missed"
    | "rejected"
    | "cancelled"
    | "busy"
    | "failed";

export interface CallHistory {
    callId: string;
    callType: "video" | "voice";
    status: CallHistoryStatus;
    duration: number;
    caller: string;
    receiver: string;
}
export interface CallSignal {
    callId: string;
    action: CallAction;
    createdAt: number;
    description?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
}

export interface CallSession {
    callId: string;
    username: string;
}

export interface IncomingCallProps {
    username: string;
    onAccept: () => void;
    onReject: () => void;
    isOpening: boolean;
}
export interface VideoCallModalProps {
    localStream: MediaStream;
    remoteStream: MediaStream | null;
    username: string;
    currentUsername: string;
    callStatus: CallStatus;
    duration: string;
    isMicOn: boolean;
    isCameraOn: boolean;
    isSpeakerOn: boolean;
    isRemoteCameraOn: boolean;
    onToggleMic: () => void;
    onToggleCamera: () => void;
    onToggleSpeaker: () => void;
    onEndCall: () => void;
}


export interface CallPayload {
    description?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
}