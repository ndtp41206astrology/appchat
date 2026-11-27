import { useTranslation } from "react-i18next";
import { useLogin } from "../hooks/useLogin";
import FormInput from "./FormInput";
import { Link } from "react-router-dom";

export const LoginForm = () => {
    const { t } = useTranslation();
    const {
        username,
        setUsername,
        password,
        setPassword,
        message: successMessage,
        errors,
        isLoading,
        handleSubmit,
    } = useLogin();

    return (
        <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
            <h1 className="text-center text-4xl font-bold text-[var(--text-h)]">
                {t("auth.login_title")}
            </h1>

            <FormInput
                label={t("auth.username_label")}
                name="username"
                value={username}
                onChange={setUsername}
                placeholder={t("auth.username_placeholder")}
                errors={errors.username ? t(errors.username) : ""}
                disabled={isLoading}
            />
            <FormInput
                label={t("auth.password_label")}
                name="password"
                value={password}
                onChange={setPassword}
                placeholder={t("auth.password_placeholder")}
                type="password"
                errors={errors.password ? t(errors.password) : ""}
                disabled={isLoading}
            />

            {errors.serverError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-500 dark:bg-red-950/30 dark:text-red-400">
                    {t(errors.serverError)}
                </p>
            )}

            {successMessage && (
                <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-600 dark:bg-green-950/30 dark:text-green-400">
                    {t(successMessage)}
                </p>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="min-h-[46px] w-full rounded-full bg-[var(--accent)] px-4 text-xl font-semibold text-white transition-colors hover:bg-[#8425D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading ? t("auth.logging_in") : t("auth.login_title")}
            </button>

            <p className="text-center text-sm text-[var(--text)] lg:hidden">
                {t("auth.dont_have_account")}{" "}
                <Link
                    to="/register"
                    className="font-semibold text-[var(--accent)] hover:underline"
                >
                    {t("auth.register_title")}
                </Link>
            </p>
        </form>
    );
};
