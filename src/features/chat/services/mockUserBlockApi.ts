const STORAGE_KEY = (ownerUsername: string) =>
  `appchat:blocked-users:v1:${ownerUsername}`;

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

const readBlockedUsers = (ownerUsername: string): string[] => {
  if (!ownerUsername.trim()) return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY(ownerUsername));
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return [
      ...new Set(
        parsed.filter(
          (value): value is string =>
            typeof value === "string" && value.trim().length > 0,
        ),
      ),
    ];
  } catch {
    return [];
  }
};

const writeBlockedUsers = (
  ownerUsername: string,
  usernames: string[],
): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY(ownerUsername), JSON.stringify(usernames));
    return true;
  } catch {
    return false;
  }
};

export const getBlockedUsersMock = async (
  ownerUsername: string,
): Promise<string[]> => readBlockedUsers(ownerUsername);

export const isUserBlockedMock = async (
  ownerUsername: string,
  username: string,
): Promise<boolean> => {
  const normalized = normalizeUsername(username);
  return (
    normalized.length > 0 &&
    readBlockedUsers(ownerUsername).some((item) =>
      sameUsername(item, normalized),
    )
  );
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

  const current = readBlockedUsers(currentUsername);
  if (current.some((item) => sameUsername(item, normalized))) {
    return { success: false, error: "already_blocked" };
  }

  const next = [...current, normalized];
  if (!writeBlockedUsers(currentUsername, next)) {
    return { success: false, error: "storage_unavailable" };
  }
  return { success: true, data: next };
};

export const unblockUserMock = async (
  username: string,
  ownerUsername: string,
): Promise<MockBlockApiResult<string[]>> => {
  const normalized = normalizeUsername(username);
  if (!normalized) return { success: false, error: "username_required" };

  const current = readBlockedUsers(ownerUsername);
  if (!current.some((item) => sameUsername(item, normalized))) {
    return { success: false, error: "not_blocked" };
  }

  const next = current.filter((item) => !sameUsername(item, normalized));
  if (!writeBlockedUsers(ownerUsername, next)) {
    return { success: false, error: "storage_unavailable" };
  }
  return { success: true, data: next };
};
