import { useCallback, useEffect, useRef, useState } from "react";
import { websocketService } from "../../../services/websocket/websocket";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";
import type { PendingCheck } from "../types/chat";

export type OnlineStatus = "idle" | "checking" | "online" | "offline" | "error";

const CHECK_TIMEOUT_MS = 5000;

export const useUserOnlineStatus = (username?: string, type?: number) => {
  const [status, setStatus] = useState<OnlineStatus>("idle");
  const [retryCount, setRetryCount] = useState(0);

  const pendingRef = useRef<PendingCheck[]>([]);
  const latestIdRef = useRef(0);

  const removePending = (id: number) => {
    const index = pendingRef.current.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const [entry] = pendingRef.current.splice(index, 1);
    clearTimeout(entry.timer);
    return entry;
  };

  const parseOnline = (data: unknown): boolean | undefined => {
    if (typeof data === "boolean") return data;
    if (data && typeof data === "object") {
      const v = (data as { status?: unknown }).status;
      if (typeof v === "boolean") return v;
      if (v === "true") return true;
      if (v === "false") return false;
    }
    return undefined;
  };

  useEffect(() => {
    const handleResponse = (res: WsResponsePayload<unknown>) => {
      const echoedUser = (res.data as { user?: string } | undefined)?.user;
      const index = echoedUser
        ? pendingRef.current.findIndex((p) => p.username === echoedUser)
        : 0;
      const target = pendingRef.current[index];
      if (!target) return;

      removePending(target.id);
      if (target.id !== latestIdRef.current) return;

      const online = parseOnline(res.data);
      if (res.status === "error" || online === undefined) {
        setStatus("error");
        return;
      }
      setStatus(online ? "online" : "offline");
    };

    websocketService.on("CHECK_USER_ONLINE", handleResponse);
    return () => {
      websocketService.off("CHECK_USER_ONLINE", handleResponse);
      pendingRef.current.forEach((p) => clearTimeout(p.timer));
      pendingRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!username || type === 1) {
      latestIdRef.current += 1;
      setStatus("idle");
      return;
    }

    const id = ++latestIdRef.current;
    setStatus("checking");

    let cancelled = false;
    let attempt = 0;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const MAX_ATTEMPTS = 4;

    const trySend = () => {
      if (cancelled || id !== latestIdRef.current) return;
      attempt += 1;
     
      const sent = websocketService.send("CHECK_USER_ONLINE", {
        user: username,
      });
      if (!sent) {
        websocketService.connect();
        if (attempt < MAX_ATTEMPTS) {
          retryTimer = setTimeout(trySend, 800);
        } else {
          setStatus("error");
        }
        return;
      }

      const timer = setTimeout(() => {
        removePending(id);
        if (cancelled || id !== latestIdRef.current) return;
        if (attempt < MAX_ATTEMPTS) {
          trySend();
        } else {
          setStatus("error");
        }
      }, CHECK_TIMEOUT_MS);

      pendingRef.current.push({ id, username, timer });
    };

    trySend();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [username, type, retryCount]);

  const refresh = useCallback(() => setRetryCount((c) => c + 1), []);

  return { status, isOnline: status === "online", refresh };
};
