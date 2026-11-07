import {createSlice} from '@reduxjs/toolkit'

interface ContactState {
    contacts: any[];
}
const initialState: ContactState = {
    contacts: [],
}

export const contactSlice = createSlice({
    name: 'contact',
    initialState,
    reducers:{},
})

export default contactSlice.reducer;