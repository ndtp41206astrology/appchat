import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../store/ index";
import { setBlockedUsers } from "../../../store/slices/contactSlice";
import {
  blockUserMock,
  getBlockedUsersMock,
  unblockUserMock,
} from "../services/mockUserBlockApi";

export const useBlockedUsers = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { conversations, blockedUsers } = useSelector((state: RootState) => state.contact);
  const currentUsername = useSelector((state: RootState) => state.auth.user?.username || "");
  const [error, setError] = useState("");
  const knownUsernames = useMemo(() => conversations
    .filter((conversation) => conversation.type === 0)
    .map((conversation) => conversation.name), [conversations]);

  useEffect(() => {
    let active = true;
    void getBlockedUsersMock().then((users) => {
      if (active) dispatch(setBlockedUsers(users));
    });
    return () => { active = false; };
  }, [dispatch]);

  const isBlocked = useCallback((username: string) =>
    blockedUsers.some((user) => user.localeCompare(username, undefined, { sensitivity: "accent" }) === 0),
  [blockedUsers]);

  const block = useCallback(async (username: string) => {
    setError("");
    const result = await blockUserMock(username, currentUsername, knownUsernames);
    if (result.success) dispatch(setBlockedUsers(result.data));
    else setError(result.error);
    return result.success;
  }, [currentUsername, dispatch, knownUsernames]);

  const unblock = useCallback(async (username: string) => {
    setError("");
    const result = await unblockUserMock(username);
    if (result.success) dispatch(setBlockedUsers(result.data));
    else setError(result.error);
    return result.success;
  }, [dispatch]);

  return { blockedUsers, isBlocked, block, unblock, error };
};
