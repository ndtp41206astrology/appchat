import {isRequired, isValiPass, isValiUserName} from "../../../utils/validations.ts";
import type {FormErrors} from "../../../store/slices/authSlice.ts";

export const validationsRegister = (username: string, password: string, confirmPassword: string): FormErrors => {
    const errors: FormErrors = {};

    if (!isRequired(username)) {
        errors.username = 'Tên đăng nhập không được để trống'
    } else if (!isValiUserName(username)) {
        errors.username = 'Tên đăng nhập từ 3 đến 20, không chưa ký tự đặt biệt';
    }

    if (!isRequired(password)) {
        errors.password = 'Mật khẩu không được để trống';
    }else if(!isValiPass(password)) {
        errors.password ='Mật khẩu phải có ít nhất 6 ký tự';
    }

    if(confirmPassword !== password){
        errors.confirmPassword = 'Mật khẩu nhập lại không trùng khớp';
    }

    return errors;
}