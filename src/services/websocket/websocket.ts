import type {
  WsCallback,
  WsRequestPayload,
  WsResponsePayload,
} from "./types.ts";

const WS_URL = "wss://chat.longapp.io.vn/chat/chat";

class WebSocketService {
  private static instance: WebSocketService;
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<WsCallback>> = new Map();
  private isManualDisconnect = false;
  private reconTimer: ReturnType<typeof setTimeout> | null = null;
  private disconTimer: ReturnType<typeof setTimeout> | null = null;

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
      console.log("WebSocket Connected!");

    const savedUser = localStorage.getItem("chat_user");
      if (savedUser) {
        try {
          const { user, pass, code } = JSON.parse(savedUser);
          if (code) {
            this.send("RE_LOGIN", { user, code }); // Dùng trực tiếp this.send ở đây
          } else if (user && pass) {
            this.send("LOGIN", { user, pass });
          }
        } catch (e) {
          console.error("Lỗi parse savedUser", e);
        }
      }
    };

    socket.onmessage = (message) => {
      try {
        const res: WsResponsePayload = JSON.parse(message.data);
        if (res?.event) {
          this.listeners.get(res.event)?.forEach((cb) => cb(res));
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
        setTimeout(() => this.connect(), 3000);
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
}

export const websocketService = WebSocketService.getInstance();
