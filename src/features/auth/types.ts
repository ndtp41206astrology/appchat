import type {WsRequestPayload, WsResponsePayload} from "../../services/websocket/types.ts";

export interface LoginRequestData {
    user: string;
    pass: string;
}

export interface LoginSuccessData {
    RE_LOGIN_CODE: string;
}
export type LoginSession = {
    user: string;
    code: string;
};
export type WsLoginRequest = WsRequestPayload<LoginRequestData>;
export type WsLoginResponse = WsResponsePayload<LoginSuccessData>;