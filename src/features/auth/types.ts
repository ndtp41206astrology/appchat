export interface User{
    username: string,
}

export interface AuthSate{
    user: User | null;
    reLoginCode: string| null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isInitialized: boolean;
    error: string|null;
}
export interface LoginSuccessPayload{
    username: string;
    reLoginCode: string;
}