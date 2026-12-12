import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export const MainLayout: React.FC = () => {
    return (
        <div className="app-shell min-h-screen w-full flex flex-col bg-gray-50 text-gray-800">
            <header className="legacy-header hidden bg-blue-600 text-white p-4 shadow-md justify-between items-center">
                <h1 className="text-xl font-bold">AppChat Frontend</h1>
                <nav className="flex gap-4">
                    <Link to="/chat" className="hover:underline">Chat Workspace</Link>
                    <Link to="/login" className="hover:underline">Đăng nhập</Link>
                    <Link to="/register" className="hover:underline">Đăng ký</Link>
                </nav>
            </header>

            <main className="app-main flex-1 min-h-0 w-full max-w-none p-0 m-0">
                <Outlet />
            </main>
        </div>
    );
};