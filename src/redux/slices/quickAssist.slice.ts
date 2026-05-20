import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export interface QuickAssistKeyword {
  _id: string;
  keyword: string;
  description?: string;
  isActive?: boolean;
}

interface QuickAssistState {
  keywords: QuickAssistKeyword[];
  loading: boolean;
}

const initialState: QuickAssistState = {
  keywords: [],
  loading: false,
};

export const quickAssistSlice = createSlice({
  name: 'quickAssist',
  initialState,
  reducers: {
    fetchKeywords: state => {
      state.loading = true;
    },
    setKeywords: (state, action: PayloadAction<QuickAssistKeyword[]>) => {
      state.keywords = action.payload;
      state.loading = false;
    },
  },
});

export default quickAssistSlice;
