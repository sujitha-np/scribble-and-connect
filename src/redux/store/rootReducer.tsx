import {combineReducers} from 'redux';
import appSlice from '../slices/app.slice';
import {authSlice} from '../slices/auth.slice';
import {loader} from '../slices/loader.slice';
import {chatList} from '../slices/chatList.slice';
import {chat} from '../slices/chat.slice';
import {contact} from '../slices/contact.slice';
import {mediaUpload} from '../slices/mediaUpload.slice';
import {deviceFetch} from '../slices/deviceFetch.slice ';
import departmentSlice from '../slices/department.slice';
import quickAssistSlice from '../slices/quickAssist.slice';
// import authSlice from '../slices/auth.slice';

export const rootReducer = combineReducers({
  app: appSlice.reducer,
  authSlice: authSlice.reducer,
  loader: loader.reducer,
  chatList: chatList.reducer,
  chat: chat.reducer,
  contact: contact.reducer,
  mediaUpload: mediaUpload.reducer,
  deviceFetch: deviceFetch.reducer,
  department: departmentSlice.reducer,
  quickAssist: quickAssistSlice.reducer,
});
// export default rootReducer;
export type RootState = ReturnType<typeof rootReducer>;
