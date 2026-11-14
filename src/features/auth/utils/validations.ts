import {
  isRequired,
  isValiPass,
  isValiUserName,
} from "../../../utils/validations.ts";
import type { FormErrors } from "../../../store/slices/authSlice.ts";

export const validationsRegister = (
  username: string,
  password: string,
  confirmPassword: string,
): FormErrors => {
  const errors: FormErrors = {};

  if (!isRequired(username)) {
    errors.username = "auth.username_required";
  } else if (!isValiUserName(username)) {
    errors.username = "auth.username_invalid";
  }

  if (!isRequired(password)) {
    errors.password = "auth.password_required";
  } else if (!isValiPass(password)) {
    errors.password = "auth.password_invalid";
  }

  if (!isRequired(confirmPassword)) {
    errors.confirmPassword = "auth.confirm_password_required";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "auth.password_mismatch";
  }

  return errors;
};

export const validationsLogin = (
  username: string,
  password: string,
): FormErrors => {
  const errors: FormErrors = {};

  if (!isRequired(username)) {
    errors.username = "auth.username_required";
  }

  if (!isRequired(password)) {
    errors.password = "auth.password_required";
  }

  return errors;
};
