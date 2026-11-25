import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useEffect } from "react";
import { websocketService } from "./services/websocket/websocket.ts";
import { useAppDispatch } from "./store/hooks";
import type {WsResponsePayload} from "./services/websocket/types.ts";
import type {LoginSuccessData} from "./features/auth/types.ts";
import {loginSuccess, logoutSuccess} from "./store/slices/authSlice.ts";
import {store} from "./store/ index.ts";

export const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    websocketService.setSessionProvider(() => {
      const { user, reLoginCode } = store.getState().auth;

      if (!user || !reLoginCode) {
        return null;
      }

      return {
        user: user.username,
        code: reLoginCode,
      };
    });

    const handleReLogin = (
        res: WsResponsePayload<LoginSuccessData>,
    ) => {
      const username = websocketService.getReLoginUsername();
      const currentUser = store.getState().auth.user;
      const newCode = res.data?.RE_LOGIN_CODE;

      if (!username || username !== currentUser?.username) {
        return;
      }

      if (res.status === "success" && newCode) {
        dispatch(
            loginSuccess({
              username,
              reloginCode: newCode,
            }),
        );
      } else {
        dispatch(logoutSuccess());
      }
    };

    websocketService.on("RE_LOGIN", handleReLogin);
    websocketService.connect();

    return () => {
      websocketService.off("RE_LOGIN", handleReLogin);
    };
  }, [dispatch, store]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
