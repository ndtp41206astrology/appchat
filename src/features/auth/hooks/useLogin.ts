import type { LoginErrors } from "../../../store/slices/authSlice";
import { useState } from "react";
import { validationsLogin } from "../utils/validations";

export const useLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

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
  };
};
