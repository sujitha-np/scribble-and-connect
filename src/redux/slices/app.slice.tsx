// import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// export type Theme = 'light' | 'dark';
// interface AppState {
//   theme: Theme;
//   // Other properties in your app slice
// }
// const initialState: AppState = {
//   theme: 'light',
// };

// export const setTheme = (state: AppState, action: PayloadAction<Theme>) => {
//   state.theme = action.payload;
// };

// const appSlice = createSlice({
//   name: 'app',
//   initialState,
//   reducers: {
//     setTheme: (state: AppState, action: PayloadAction<Theme>) => {
//       state.theme = action.payload;
//     },
//   },
// });

// export default appSlice;



import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark' | 'system';

interface AppState {
  theme: Theme;
  // You can add more properties here
}

const initialState: AppState = {
  theme: 'system', // ← Follow system theme by default on first launch
};

// export const setTheme = (state: AppState, action: PayloadAction<Theme>) => {
//   state.theme = action.payload;
// };

export const setTheme = (state: AppState, action: PayloadAction<Theme>) => {
  state.theme = action.payload;
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
  },
});

export default appSlice;

