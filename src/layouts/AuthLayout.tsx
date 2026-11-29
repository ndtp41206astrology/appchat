import {Link, Outlet, useLocation} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {ArrowLeft, ArrowRight} from "lucide-react";
import {LanguageToggle} from "../components/common/LanguageToggle";
import {ThemeToggle} from "../components/common/ThemeToggle";
import authImage from "../assets/image/auth.jpg";

export const AuthLayout = () => {
    const {t} = useTranslation();
    const {pathname} = useLocation();
    const isRegister = pathname.replace(/\/$/, "") === "/register";

    return (
        <main
            className="relative flex min-h-svh items-center justify-center bg-[var(--bg)] px-4 pb-8 transition-colors duration-300 sm:px-8">
            <div className="absolute right-4 top-5 flex items-center gap-2 sm:right-8">
                <LanguageToggle/>
                <ThemeToggle/>
            </div>

            <div
                className="relative grid w-full max-w-[800px] overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card-bg)] shadow-[var(--shadow)] lg:min-h-[480px] lg:grid-cols-2">
                <div
                    className={`flex items-center justify-center px-7 py-10 sm:px-12 lg:row-start-1 lg:px-14 lg:py-14 ${
                        isRegister ? "lg:col-start-2" : "lg:col-start-1"
                    }`}
                >
                    <div className="w-full max-w-[380px]">
                        <Outlet/>
                    </div>
                </div>

                <div
                    className={`absolute inset-y-0 left-0 z-10 hidden w-1/2 items-center justify-center overflow-hidden transition-transform duration-700 ease-in-out lg:flex ${
                        isRegister ? "translate-x-0" : "translate-x-full"
                    }`}
                >
                    <img
                        src={authImage}
                        alt=""
                        className={`absolute left-0 top-0 h-full w-[200%] max-w-none object-cover transition-transform duration-700 ease-in-out ${
                            isRegister ? "translate-x-0" : "-translate-x-1/2"
                        }`}
                    />

                    <div className="absolute inset-0 bg-black/35"/>

                    <div className="relative z-10 flex w-full flex-col items-center gap-5 px-10 text-center">
                        <h2 className="text-3xl font-bold leading-tight text-white">
                            {t(isRegister ? "auth.welcome_back" : "auth.get_started")}
                        </h2>

                        <p className="text-xl text-white/90">
                            {t(isRegister
                                ? "auth.login_description"
                                : "auth.register_description")}
                        </p>

                        <Link
                            to={isRegister ? "/login" : "/register"}
                            className="flex min-h-12 w-full max-w-[250px] items-center justify-center gap-2 rounded-[28px] border-3 border-white font-semibold text-white transition-all duration-300 hover:tracking-[2px] hover:border-[var(--accent)] hover:bg-[var(--accent)]">
                            {isRegister && <ArrowLeft size={20}/>}

                            {t(isRegister ? "auth.login_title" : "auth.register_title")}

                            {!isRegister && <ArrowRight size={20}/>}
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
};
