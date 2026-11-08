export interface WsRequestPayload {
    action: 'onchat';
    data: {
        event: string;
        data?: unknown;
    };
}

export interface WsResponsePayload {
    status: 'success' | 'error';
    event: string;
    data?: unknown;
    mes?: string;
}

export type WsCallback = (response: WsResponsePayload) => void;