import { Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout.tsx";
import { ChatPage } from "../pages/ChatPage.tsx";
import { LoginPage } from "../pages/LoginPage.tsx";
import { RegisterPage } from "../pages/RegisterPage.tsx";
import { useAppSelector } from "../store/hooks.ts";
import {AuthLayout} from "../layouts/AuthLayout.tsx";

export const AppRoutes = () => {
  const ChatRoute = () => {
    const { isInitializing, isAuthenticated } = useAppSelector(
      (state) => state.auth,
    );

    if (isInitializing) {
      return <p>Đang khôi phục phiên đăng nhập…</p>;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    return <ChatPage />;
  };
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<MainLayout  />}>
        <Route path="/chat" element={<ChatRoute />} />
        <Route
          path="*"
          element={
            <div className="text-center mt-10">404 - Trang không tồn tại</div>
          }
        />
      </Route>
    </Routes>
  );
};
