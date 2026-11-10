import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {RootState} from "../ index.ts";
import type {Root} from "react-dom/client";

export interface User {
    username: string;
}

export interface AuthState {
    user: User | null;
    reLoginCode: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isInitializing: boolean;
    error: string | null;
}

export interface LoginSuccessPayload {
    username: string;
    reloginCode: string;
}

const savedReLoginCode = localStorage.getItem('RE_LOGIN_CODE');
const savedUsername = localStorage.getItem('RE_USERNAME');


const initialState: AuthState = {
    user: savedUsername ? {username: savedUsername} : null,
    reLoginCode: savedReLoginCode || null,
    isAuthenticated: false,
    isLoading: false,
    isInitializing: !!savedReLoginCode,
    error: null,
}

export interface FormErrors {
    username?: string;
    password?: string;
    confirmPassword?: string;
    serverError?: string;
}

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setInitializing: (state, action: PayloadAction<boolean>) => {
            state.isInitializing = action.payload;
        },
        setAuthError: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
            state.isLoading = false;
            state.isInitializing = false;
        },
        clearAuthError: (state) => {
            state.error = null;
        },
        loginSuccess: (state, action: PayloadAction<LoginSuccessPayload>) => {
            const {username, reloginCode} = action.payload;

            state.user = {username};
            state.reLoginCode = reloginCode;
            state.isAuthenticated = true;
            state.isLoading = false;
            state.isInitializing = false;
            state.error = null;
            localStorage.setItem('RE_LOGIN_CODE', JSON.stringify(state));
            localStorage.setItem("USER_NAME", username);
        },
        updateUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
            if (action.payload.username) {
                localStorage.setItem("USER_NAME", action.payload.username);
            }
        },
        logoutSuccess: (state) => {
            state.user = null;
            state.reLoginCode = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.isInitializing = false;
            state.error = null;
            localStorage.removeItem('RE_LOGIN_CODE');
            localStorage.removeItem("USER_NAME");
        }

    },
})


export const {
    setLoading,
    setInitializing,
    setAuthError,
    clearAuthError,
    loginSuccess,
    updateUser,
    logoutSuccess,
} = authSlice.actions;


export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectCurrentUsername = (state: RootState) => state.auth.user?.username || '';
export const selectAuthLoading = (state: RootState) => state.auth.isLoading;
export const selectAuthInitializing = (state: RootState) => state.auth.isInitializing;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectLoginCode = (state: RootState) => state.auth.reLoginCode


export default authSlice.reducer;