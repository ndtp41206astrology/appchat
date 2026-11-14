export interface WsRequestPayload<T = unknown> {
    action: 'onchat';
    data: {
        event: string;
        data?: T;
    };
}

export interface WsResponsePayload<T = unknown> {
    status: 'success' | 'error';
    event: string;
    data?: T;
    mes?: string;
}

export type WsCallback<T = unknown> = (response: WsResponsePayload<T>) => void;