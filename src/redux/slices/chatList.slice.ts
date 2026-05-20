import {createSlice, PayloadAction} from '@reduxjs/toolkit';
interface InitialState {
  data: [];
  chatListFilter: {
    search: string;
  };
  buisnessProfile: [];
  chatFilter: {
    page: number;
    hasNextPage: boolean;
    search: string;
    flag?: boolean;
    departmentId?: string;
  };
  loader: boolean;
}
interface DataItem {
  chat: any;
  messageCount: number;
}
const initialState = {
  data: [
    {
      chat: {
        _id: '',
        phone_number: '',
        name: '',
        last_message_at: '',
        updatedAt: '',
        isBlocked: '',
        messages: {},
      },
    },
  ],
  chatListFilter: {
    search: '',
  },
  chatFilter: {
    page: 1,
    hasNextPage: false,
    search: '',
    flag: false,
    filter: '',
    endCursor: '', // For cursor-based pagination
    departmentId: '',
    quickAssistKeyword: '',
  },
  buisnessProfile: {
    data: [],
  },
  buisnessProfileDetails: [],
  loader: false,
  count: 0,
  newChat: [],
  newChatLoader: false,
};

const fetchChatList = (state: any, action: PayloadAction<any>) => {
  state.loader = true;
};
const addContact = (state: any, action: PayloadAction<any>) => state;
// const fetchChatList = (state: any, action: PayloadAction<any>) => state;
const setChatList = (state: any, action: any) => {
  state.data = [...state.data, ...action.payload];
  state.loader = false;

  return state;
};
const fetchNewChat = (state: any, action: PayloadAction<any>) => {
  state.newChatLoader = true;
};

const setNewChat = (state: any, action: any) => {
  state.newChat = action.payload;
  state.newChatLoader = false;

  return state;
};
const setEmptyChatList = (state: any, action: PayloadAction<{data: []}>) => {
  // console.warn('token', action.payload);

  // state.count = 0;
  state.data = [];
};

const prependChat = (state: any, action: PayloadAction<any>) => {
  const incomingChat = action.payload;
  const chatId = incomingChat?._id || incomingChat?.chat?._id;

  if (!chatId) {
    console.warn('prependChat: No chat ID found in payload');
    return;
  }

  // Check if chat already exists in the list
  const existingIndex = state.data.findIndex(
    (item: DataItem) => item?.chat?._id === chatId,
  );

  if (existingIndex !== -1) {
    // Chat exists - remove it from current position and move to top
    // DO NOT replace chat data - keep existing data which came from API
    const [existingChat] = state.data.splice(existingIndex, 1);

    // Only increment the message count, don't replace chat data
    existingChat.messageCount = (existingChat.messageCount || 0) + 1;

    // Update only the timestamp if available
    if (incomingChat.last_message_at || incomingChat.chat?.last_message_at) {
      existingChat.chat.last_message_at =
        incomingChat.last_message_at || incomingChat.chat?.last_message_at;
    }

    state.data.unshift(existingChat);
  } else {
    // New chat - add to top with incoming data
    const newChatItem: DataItem = {
      chat: incomingChat.chat || incomingChat,
      messageCount: incomingChat.unreadCount || 1,
    };
    state.data.unshift(newChatItem);
  }
};

const setChatListFilter = (state: any, action: any) => {
  state.chatListFilter = action.payload;
  return state;
};
const setChatFilter = (state: InitialState, action: any) => {
  // console.warn('token', action.payload);

  state.chatFilter = action.payload;
  return state;
};

const featchBuisnessProfile = (state: any) => state;
const setBuissnessProfileData = (state: any, action: any) => {
  // console.warn('token', action.payload);

  state.buisnessProfile = action.payload;
  return state;
};

const setContactCount = (state: any, action: any) => {
  state.count = action.payload;

  return state;
};
const featchBuisnessProfileDetails = (state: any) => state;
const setBuissnessProfileDetails = (state: any, action: any) => {
  // console.warn('token', action.payload);

  state.buisnessProfileDetails = action.payload;
  return state;
};

const chatList = createSlice({
  name: 'chatList',
  initialState,
  reducers: {
    setEmptyChatList,
    setChatFilter,
    setChatList,
    fetchChatList,
    prependChat,
    setChatListFilter,
    featchBuisnessProfile,
    setBuissnessProfileData,
    addContact,
    setContactCount,
    featchBuisnessProfileDetails,
    setBuissnessProfileDetails,
    fetchNewChat,
    setNewChat,
  },
});

export {chatList};
