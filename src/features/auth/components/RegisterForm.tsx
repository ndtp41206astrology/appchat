import { Link } from "react-router-dom";
import { useRegister } from "../hooks/useRegister.ts";
import FormInput from "./FormInput.tsx";

export const RegisterForm = () => {
    const {
        username,
        setUsername,
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        errors,
        isLoading,
        successMessage,
        handleSubmit,
    } = useRegister();

    return (
        <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
            <h1 className="text-center text-3xl font-bold text-[var(--text-h)]">
                Đăng ký
            </h1>

            <FormInput
                label="Tên đăng nhập"
                name="username"
                value={username}
                onChange={setUsername}
                placeholder="Nhập tên người dùng"
                errors={errors.username || ""}
                disabled={isLoading}
            />

            <FormInput
                label="Mật khẩu"
                name="password"
                value={password}
                onChange={setPassword}
                placeholder="Nhập mật khẩu của bạn"
                type="password"
                errors={errors.password || ""}
                disabled={isLoading}
            />

            <FormInput
                label="Nhập lại mật khẩu"
                name="confirmPassword"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Nhập lại mật khẩu"
                type="password"
                errors={errors.confirmPassword || ""}
                disabled={isLoading}
            />

            {errors.serverError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-500 dark:bg-red-950/30 dark:text-red-400">
                    {errors.serverError}
                </p>
            )}

            {successMessage && (
                <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-600 dark:bg-green-950/30 dark:text-green-400">
                    {successMessage}
                </p>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="min-h-[46px] w-full rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#8425D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading ? "Đang đăng ký..." : "Đăng ký"}
            </button>

            <p className="text-center text-sm text-[var(--text)]">
                Bạn đã có tài khoản?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-[var(--accent)] hover:underline"
                >
                    Đăng nhập
                </Link>
            </p>
        </form>
    );
};
