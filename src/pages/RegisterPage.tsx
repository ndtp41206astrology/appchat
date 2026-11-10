import { RegisterForm } from "../features/auth/components/RegisterForm";
import authImage from "../assets/image/auth.png";

export const RegisterPage = () => {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#FAF7FF] px-6 py-10">
      <div className="grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="hidden items-center justify-center lg:flex">
          <img
            src={authImage}
            alt="Register illustrations"
            className="w-full max-w-[620px] object-contain"
          />
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-[480px] rounded-xl bg-white px-8 py-12 shadow-md sm:px-12 sm:py-16">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
