import type { TFunction } from "i18next";
import type { OnlineStatus } from "../hooks/useUserOnlineStatus";

export const getStatusText = (
  type: 0 | 1,
  presence: OnlineStatus,
  t: TFunction,
): string => {
  if (type === 1) return t("chat.group_member_count", { count: 3 });
  if (presence === "online") return t("chat.presence_online");
  if (presence === "offline") return t("chat.presence_offline");

  return "";
};
