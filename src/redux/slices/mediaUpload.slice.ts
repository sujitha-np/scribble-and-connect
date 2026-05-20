import {createSlice, PayloadAction} from '@reduxjs/toolkit';
// interface image {
//   type: string;
//   payload: any;
// }
interface Media {
  type: string;
  res?: {
    uri?: string;
    path?: string;
    name?: string;
    type?: string;
    mime?: string;
  };
}

interface MediaState {
  media: Media | null;
}

const initialState: MediaState = {
  media: null,
};
const mediaUpload = createSlice({
  name: 'mediaUpload',
  initialState,
  // initialState: {
  //   media: []
  
  // },
  reducers: {
    setMediaUpload: (state, action: PayloadAction<Media | null>) => {
      state.media = action.payload;
      return state;
    },
  },
});
export const {setMediaUpload} = mediaUpload.actions;

export {mediaUpload};
