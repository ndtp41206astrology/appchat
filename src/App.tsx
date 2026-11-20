import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useEffect } from "react";
import { websocketService } from "./services/websocket/websocket.ts";
import { useAppDispatch } from "./store/hooks";
import type {WsResponsePayload} from "./services/websocket/types.ts";
import type {LoginSuccessData} from "./features/auth/types.ts";
import {loginSuccess, logoutSuccess} from "./store/slices/authSlice.ts";

export const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleReLogin = (res: WsResponsePayload<LoginSuccessData>) => {
      const username = localStorage.getItem("USER_NAME");
      const newCode = res.data?.RE_LOGIN_CODE;

      if (res.status === "success" && username && newCode) {
        dispatch(loginSuccess({ username, reloginCode: newCode }));
      } else {
        dispatch(logoutSuccess());
      }
    };

    websocketService.on("RE_LOGIN", handleReLogin);
    websocketService.connect();

    return () => {
      websocketService.off("RE_LOGIN", handleReLogin);
    };
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
