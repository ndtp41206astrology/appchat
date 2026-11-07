import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import contactReducer from './slices/contactSlice';
import chatReducer from './slices/chatSlice';


export const store = configureStore({
    reducer: {
        auth: authReducer,
        contact: contactReducer,
        chat: chatReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
