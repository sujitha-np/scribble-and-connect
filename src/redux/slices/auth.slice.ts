import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  loginInterface,
  resetPasswrdInterfaces,
  sendOtpInterface,
  verifyOtpInterface,
} from '../../services/interfaces/loginInterfaces';
// interface InitialState {
//   token: string;
//   user: [
//    { tenantID:string;
//         token:string;}
//   ];
// }
// const initialState = {
//   token: null,
//   user: [

//   ],
// };

interface User {
  tenantID: string;
  token: string;
  allowChatAssign?: boolean;
  rolePermissions?: string[];
  effectivePermissions?: string[];
  planPermissions?: string[];
}

interface AuthState {
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
};

export const login = (
  state: AuthState,
  action: PayloadAction<loginInterface>,
) => state;
const setAuthToken = (state: AuthState, action: PayloadAction<string>) => {
  state.token = action.payload;
  return state;
};
const setUser = (state: AuthState, action: PayloadAction<any>) => {
  state.user = action.payload;
  return state;
};
export const sendOtp = (state: any, action: PayloadAction<sendOtpInterface>) =>
  state;
export const verifyOtp = (
  state: any,
  action: PayloadAction<verifyOtpInterface>,
) => state;

export const resetPassword = (
  state: any,
  action: PayloadAction<resetPasswrdInterfaces>,
) => state;
const authSlice = createSlice({
  name: 'authSlice',
  initialState,
  reducers: {
    login,
    setAuthToken,
    setUser,
    sendOtp,
    verifyOtp,
    resetPassword,
  },
});

export {authSlice};
