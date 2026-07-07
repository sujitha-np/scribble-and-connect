import {createSlice} from '@reduxjs/toolkit';

interface loaderAction {
  type: string;
  payload: {loading: boolean};
}
const loader = createSlice({
  name: 'loader',
  initialState: {
    loading: false,
  },
  reducers: {
    setLoader: (state: any, action: loaderAction) => {
      state.loading = action.payload.loading;
    },
  },
});
export const {setLoader} = loader.actions;

export {loader};
