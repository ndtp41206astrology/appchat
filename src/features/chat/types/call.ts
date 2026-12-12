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
    | "ice";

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
    callStatus: CallStatus;
    onEndCall: () => void;
}


export interface CallPayload {
    description?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
}