import {createSlice} from '@reduxjs/toolkit'

interface ChatState  {
    message: any[],
    activeRoomId: string | null;
}

const initialState : ChatState ={
    message: [],
    activeRoomId: null,
}

export const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers:{},
})

export default chatSlice.reducer;