import {
  type LoginErrors,
  loginSuccess,
} from "../../../store/slices/authSlice";
import { useEffect, useRef, useState } from "react";
import { validationsLogin } from "../utils/validations";
import { useNavigate } from "react-router-dom";
import { websocketService } from "../../../services/websocket/websocket.ts";
import type { WsResponsePayload } from "../../../services/websocket/types.ts";
import type { LoginSuccessData } from "../types.ts";
import type { AppDispatch } from "../../../store/ index.ts";
import { useDispatch } from "react-redux";

export const useLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const dispatch = useDispatch<AppDispatch>();


  const usernameRef = useRef("");

  useEffect(() => {
    websocketService.connect();

    const handleResponse = (res: WsResponsePayload<LoginSuccessData>) => {
      setIsLoading(false);

      if (res.status === "success" && res.data) {
        const reloginCode = res.data.RE_LOGIN_CODE;
        const currentUsername = usernameRef.current;

        dispatch(
          loginSuccess({
            username: currentUsername,
            reloginCode,
          }),
        );

        setSuccessMessage("auth.login_success");
        setErrors({});

        setTimeout(() => {
          navigate("/chat");
        }, 1500);
      } else {
        setErrors({
          serverError: res.mes || "auth.login_failed",
        });
      }
    };

    websocketService.on("LOGIN", handleResponse);

    return () => {
      websocketService.off("LOGIN", handleResponse);
    };
  }, [dispatch, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage("");
    const validations = validationsLogin(username, password);
    if (Object.keys(validations).length > 0) {
      setErrors(validations);
      return;
    }
    setIsLoading(true);
    setErrors({});

    const trimUser = username.trim();
    usernameRef.current = trimUser;
    websocketService.waitForConnection((connected) => {
      if (!connected) {
        setIsLoading(false);
        setErrors({
          serverError: "auth.login_failed_connection",
        });
        return;
      }

      const sent = websocketService.send("LOGIN", {
        user: trimUser,
        pass: password,
      });

      if (!sent) {
        setIsLoading(false);
        setErrors({
          serverError: "auth.login_failed_connection",
        });
      }
    });
  };
  return {
    username,
    setUsername,
    password,
    setPassword,
    errors,
    isLoading,
    successMessage,
    handleSubmit,
    message: successMessage,
  };
};
