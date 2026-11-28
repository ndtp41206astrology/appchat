const STORAGE_KEY = "appchat:blocked-users:v1";

export type BlockApiErrorCode =
  | "username_required"
  | "cannot_block_self"
  | "user_not_found"
  | "already_blocked"
  | "not_blocked"
  | "storage_unavailable";

export type MockBlockApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: BlockApiErrorCode };

const normalizeUsername = (username: string) => username.trim();
const sameUsername = (left: string, right: string) =>
  left.localeCompare(right, undefined, { sensitivity: "accent" }) === 0;

const readBlockedUsers = (): string[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((value): value is string => typeof value === "string" && value.trim().length > 0))];
  } catch {
    return [];
  }
};

const writeBlockedUsers = (usernames: string[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usernames));
    return true;
  } catch {
    return false;
  }
};

export const getBlockedUsersMock = async (): Promise<string[]> =>
  readBlockedUsers();

export const isUserBlockedMock = async (username: string): Promise<boolean> => {
  const normalized = normalizeUsername(username);
  return normalized.length > 0 && readBlockedUsers().some((item) => sameUsername(item, normalized));
};

export const blockUserMock = async (
  username: string,
  currentUsername: string,
  knownUsernames: string[],
): Promise<MockBlockApiResult<string[]>> => {
  const normalized = normalizeUsername(username);
  if (!normalized) return { success: false, error: "username_required" };
  if (sameUsername(normalized, normalizeUsername(currentUsername))) {
    return { success: false, error: "cannot_block_self" };
  }
  if (!knownUsernames.some((known) => sameUsername(known, normalized))) {
    return { success: false, error: "user_not_found" };
  }

  const current = readBlockedUsers();
  if (current.some((item) => sameUsername(item, normalized))) {
    return { success: false, error: "already_blocked" };
  }

  const next = [...current, normalized];
  if (!writeBlockedUsers(next)) {
    return { success: false, error: "storage_unavailable" };
  }
  return { success: true, data: next };
};

export const unblockUserMock = async (
  username: string,
): Promise<MockBlockApiResult<string[]>> => {
  const normalized = normalizeUsername(username);
  if (!normalized) return { success: false, error: "username_required" };

  const current = readBlockedUsers();
  if (!current.some((item) => sameUsername(item, normalized))) {
    return { success: false, error: "not_blocked" };
  }

  const next = current.filter((item) => !sameUsername(item, normalized));
  if (!writeBlockedUsers(next)) {
    return { success: false, error: "storage_unavailable" };
  }
  return { success: true, data: next };
};
