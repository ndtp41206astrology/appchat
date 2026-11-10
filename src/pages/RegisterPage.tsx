import { RegisterForm } from "../features/auth/components/RegisterForm";
import authImage from "../assets/image/auth.png";
import { ThemeToggle } from "../components/common/ThemeToggle.tsx";
import { LanguageToggle } from "../components/common/LanguageToggle.tsx";

export const RegisterPage = () => {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[var(--bg)] px-6 py-10 transition-colors duration-300">
      <div className="absolute right-6 top-5 z-20">
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="hidden items-center justify-center lg:flex">
          <img
            src={authImage}
            alt="Register illustration"
            className="w-full max-w-[620px] object-contain"
          />
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-[480px] rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-8 py-12 transition-colors duration-300 sm:px-12 sm:py-16">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
};
