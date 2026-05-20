import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {number} from 'yup';
interface InitialState {
  data: [];
  count: number;

  contactFilter: {
    page?: number;
    hasNextPage?: boolean;
    search?: string;
  };
}
const initialState = {
  data: [],
  count: 0,
  contactFilter: {
    page: 1,
    hasNextPage: false,
    search: '',
  },
  // isDeviceFetch:false
};

const fetchContactList = (state: any, action: PayloadAction<any>) => state;
const setContactFilter = (state: any, action: any) => {
  state.contactFilter = action.payload;
  return state;
};
const setContactList = (state: any, action: any) => {
  state.data = [...state.data, ...action.payload.contacts];
  state.count = action.payload.totalContact;

  return state;
};
const setEmptyContactList = (
  state: InitialState,
  action: PayloadAction<{data: []}>,
) => {
  state.data = [];
};

// const setDeviceContact = (state: any, action: any) => {
//   state.isDeviceFetch = action.payload;
//   return state;
// };

const contact = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    fetchContactList,
    setContactFilter,
    setContactList,
    setEmptyContactList,
    // setDeviceContact,
  },
});

export {contact};
