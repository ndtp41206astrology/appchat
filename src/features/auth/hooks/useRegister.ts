import {useNavigate} from "react-router-dom";
import {type FormEvent, useEffect, useRef, useState} from "react";
import type {FormErrors} from "../../../store/slices/authSlice.ts";
import {websocketService} from "../../../services/websocket/websocket.ts";
import type {WsResponsePayload} from "../../../services/websocket/types.ts";
import {validationsRegister} from "../utils/validations.ts";

export const useRegister = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errors, setErrors] = useState<FormErrors>({});
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const usernameRef = useRef('');

    useEffect(() => {
        websocketService.connect();

        const handleResponse = (res: WsResponsePayload) => {
            setIsLoading(false);
            if (res.status === 'success') {
                setSuccessMessage("Đăng ký thành công");
                setErrors({});
                setTimeout(() => {
                    navigate('/login', {state: {registerUser: usernameRef.current}});
                }, 1500);
            } else {
                setErrors((prev) => ({
                    ...prev,
                    serverError: res.mes || 'Đăng ký thất bại. Vui lòng thử lại!',
                }));
            }
        };

        websocketService.on('REGISTER', handleResponse);

        return () => {
            websocketService.off('REGISTER', handleResponse);
        }

    }, [navigate]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setSuccessMessage('');

        const validations = validationsRegister(username, password, confirmPassword);
        if (Object.keys(validations).length > 0) {
            setErrors(validations);
            return;
        }

        setIsLoading(true);
        setErrors({});

        const trimU = username.trim();
        usernameRef.current = trimU;

        const sent = websocketService.send("REGISTER", {user: trimU, pass: password});

        if (!sent) {
            setIsLoading(false);
            setErrors({serverError: 'Không thể kết nối đến máy chủ'});
        }
    };

    return {
        username,
        setUsername,
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        errors,
        isLoading,
        successMessage,
        handleSubmit,
    };
}