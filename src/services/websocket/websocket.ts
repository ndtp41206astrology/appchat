import type {
  WsCallback,
  WsRequestPayload,
  WsResponsePayload,
} from "./types.ts";
import type { LoginSession } from "../../features/auth/types.ts";

const WS_URL = "wss://chat.longapp.io.vn/chat/chat";

class WebSocketService {
  private static instance: WebSocketService;
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<WsCallback>> = new Map();
  private isManualDisconnect = false;
  private reconTimer: ReturnType<typeof setTimeout> | null = null;
  private disconTimer: ReturnType<typeof setTimeout> | null = null;
  private getSession: () => LoginSession | null = () => null;
  private reLoginUsername: string | null = null;

  private constructor() {}

  //instance
  public static getInstance() {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  //connect
  public connect() {
    if (this.disconTimer) {
      clearTimeout(this.disconTimer);
      this.disconTimer = null;
    }

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    this.isManualDisconnect = false;
    const socket = new WebSocket(WS_URL);
    this.socket = socket;

    socket.onopen = () => {
      const session = this.getSession();

      this.reLoginUsername = null;

      if (session) {
        this.reLoginUsername = session.user;

        this.send("RE_LOGIN", {
          user: session.user,
          code: session.code,
        });
      }
    };

    socket.onmessage = (message) => {
      try {
        const res: WsResponsePayload = JSON.parse(message.data);
        if (res?.event) {
          this.listeners.get(res.event)?.forEach((cb) => {
            try {
              cb(res);
            } catch (error) {
              console.error("Lỗi xử lý sự kiện:", res.event, error);
            }
          });
        }
      } catch (err) {
        console.error("Lỗi", err);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
      if (this.socket !== socket) return;
      this.socket = null;
      if (!this.isManualDisconnect) {
        this.reconTimer = setTimeout(() => {
          this.reconTimer = null;
          this.connect();
        }, 3000);
      }
    };
  }

  // send
  public send(event: string, data?: any): boolean {
    if (this.socket?.readyState === WebSocket.OPEN) {
      const payload: WsRequestPayload = {
        action: "onchat",
        data: { event, data },
      };
      this.socket.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  //on
  public on<T = unknown>(event: string, callback: WsCallback<T>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }

    this.listeners.get(event)!.add(callback as WsCallback);
  }

  //off
  public off<T = unknown>(event: string, callback: WsCallback<T>): void {
    this.listeners.get(event)?.delete(callback as WsCallback);
  }

  // disconnect
  public disconnect(): void {
    this.isManualDisconnect = true;

    if (this.reconTimer) {
      clearTimeout(this.reconTimer);
      this.reconTimer = null;
    }

    if (this.disconTimer) {
      clearTimeout(this.disconTimer);
    }

    this.disconTimer = setTimeout(() => {
      const socket = this.socket;

      this.socket = null;
      this.disconTimer = null;

      socket?.close(1000, "Client disconnected");
    }, 0);
  }

  public setSessionProvider(provider: () => LoginSession | null) {
    this.getSession = provider;
  }

  public getReLoginUsername() {
    return this.reLoginUsername;
  }
  public waitForConnection(callback: (connected: boolean) => void) {
    this.connect();

    let count = 0;

    const timer = setInterval(() => {
      count++;

      if (this.socket?.readyState === WebSocket.OPEN) {
        clearInterval(timer);
        callback(true);
      } else if (count >= 50) {
        clearInterval(timer);
        callback(false);
      }
    }, 100);
  }
}

export const websocketService = WebSocketService.getInstance();
