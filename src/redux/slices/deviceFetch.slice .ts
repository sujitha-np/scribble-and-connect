import {createSlice} from '@reduxjs/toolkit';
// import {ImageToUploadInterface} from '../../utils/database/interfaces';
interface image {
  type: string;
  payload: any ;
}
const deviceFetch = createSlice({
  name: 'deviceFetch',
  initialState: {
    isDeviceFetch:false
  },
  reducers: {
    setDeviceContact: (state: any, action: image) => {
      state.media = action.payload;
      return state;
    },
  },
});
export const {setDeviceContact} = deviceFetch.actions;

export {deviceFetch};
