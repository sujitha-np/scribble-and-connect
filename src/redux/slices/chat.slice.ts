import {createSlice, PayloadAction} from '@reduxjs/toolkit';
export interface QuickMessages {
  text: string;
  _id: string;
  tenantID: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}
interface InitialState {
  data: [];
  count: number;
  chatFilter: {
    page: number | string;
    hasNextPage: boolean;
  };
  flag: boolean;
  mediaTemplate: mediaTemplate | null;
  searchCount: number;
  label: [];
  clientUsers: [];
  catalog: [];
  quickMessages: QuickMessages[] | null;
  reminders: any[];
}

interface mediaTemplate {
  uri: string;
  path: string | null;
  name: string;
  type: string;
}

const initialState = {
  data: [],
  count: 0,
  uniqueIds: [],
  media: false,
  mediaTemplate: null,

  chatFilter: {
    page: 1,
    // hasNextPage: false,
  },
  flag: false,
  statusUpdate: false,
  templates: [],
  searchCount: 0,
  label: [],
  clientUsers: [],
  catalog: [],
  loader: false,
  isFetch: false,
  quickMessages: null,
  reminders: [],
};
// interface mediaTemplate {
//   mediaTemplate: {
//     uri?: string;
//     path?: string;
//     name?: string;
//     type?: string;
//   } | null;
// }
// const fetchChatMessages = (state: any, action: PayloadAction<any>) => state;
const fetchLastChatMessages = (state: any, action: any) => state;
const fetchTemplateMessages = (state: any, action: PayloadAction<any>) => state;
const fetchChatSearch = (state: any, action: PayloadAction<any>) => state;
const fetchQuickMessages = (state: InitialState, action: PayloadAction<void>) =>
  state;

const fetchChatMessages = (state: any, action: any) => {
  state.loader = true;
  state.isFetch = true;
};
// const setChaMessagest = (state: any, action: PayloadAction<any>) => {
//   // console.warn('token', action.payload);

//   state.data = [...state.data, action.payload];
//   // return state;
// };

const setChaMessagest = (state: any, action: PayloadAction<any>) => {
  state.isFetch = false;
  state.media = false;
  if (!state.flag && !state.statusUpdate) {
    let msg;
    // const newMessages = action.payload.messages;

    // if (!newMessages || !Array.isArray(newMessages)) {
    //   console.warn('Invalid new messages:', newMessages);
    //   return state;
    // }

    // const incomingMessages = action.payload.messages;

    // // Loop through the incoming messages
    // incomingMessages.forEach(incomingItem => {
    //   // Check if the _id exists in the current state data
    //   const existingItem = state.data.find(
    //     item => item._id === incomingItem._id,
    //   );
    //   if(existingItem){

    //     // state.data.f
    //   }

    //   console.warn('......', existingItem?._id);
    // });

    //   if (existingItem) {
    //     // If the _id exists, merge the messages
    //     existingItem.messages = [
    //       ...existingItem.messages,
    //       ...incomingItem.messages.filter(
    //         newMsg =>
    //           !existingItem.messages.some(
    //             existingMsg => existingMsg._id === newMsg._id,
    //           ),
    //       ),
    //     ];
    //   } else {
    //     // If the _id doesn't exist, add the new item to state
    //     state.data.push(incomingItem);
    //   }
    // });

    // // Sort the state.data by _id (assuming _id is a date) to maintain order
    // // state.data.sort((a, b) => new Date(b._id) - new Date(a._id));
    // state.count = action.payload.totalMessage;
    // console.warn(' state.data', state.data);
    // };

    // Use this function in your reducer

    // newMessages.forEach((newMessageGroup: any) => {
    //   const existingGroupIndex = state.data.findIndex(
    //     (existingGroup: any) => existingGroup._id === newMessageGroup._id,
    //   );

    //   if (existingGroupIndex !== -1) {
    //     // Merge messages without duplicates
    //     const existingMessages = state.data[existingGroupIndex].messages;
    //     const mergedMessages = [
    //       ...existingMessages,
    //       ...newMessageGroup.messages.filter(
    //         (newMsg: any) =>
    //           !existingMessages.some(
    //             (existingMsg: any) => existingMsg._id === newMsg._id,
    //           ),
    //       ),
    //     ];
    //     state.data[existingGroupIndex].messages = mergedMessages;
    //   } else {
    //     // If no existing group for the date, append the new group
    //     state.data.push(newMessageGroup);
    //   }
    // });

    // return state;
    // });

    // newMessages.forEach((newMessageGroup: any) => {
    //   // const existingIndex = state.uniqueIds.indexOf(newMessageGroup._id);
    //   const existingIndex = state.data.findIndex(
    //     (existingGroup: any) => existingGroup._id === newMessageGroup._id,
    //   );

    //   if (existingIndex !== -1) {
    //     // If _id exists, append the new messages to the existing group
    //     const existingGroup = state.data.find(
    //       group => group._id === newMessageGroup._id,
    //     );
    //     if (existingGroup) {
    //       existingGroup.messages.push(...newMessageGroup.messages);
    //     }
    //   } else {
    //     // If _id is unique, add it to the uniqueIds array and push the new group to state.data
    //     state.uniqueIds.push(newMessageGroup._id);
    //     state.data.push(newMessageGroup);
    //   }
    // });

    // newMessages.forEach((newMessageGroup: any) => {
    //   if (state.uniqueIds.includes(newMessageGroup._id)) {
    //     // If _id already exists, set it to an empty string
    //     newMessageGroup._id = '';
    //   } else {
    //     // If _id is unique, add it to the uniqueIds array
    //     state.uniqueIds.push(newMessageGroup._id);
    //   }
    // });
    // state.data = [...state.data, action.payload];
    // Prepend the new messages to the existing data
    // state.data = [...newMessages, ...state.data];
    // state.count = action.payload.totalMessage;

    // newMessages.forEach((newMessageGroup: any) => {
    //   const existingGroupIndex = state.data.findIndex(
    //     (existingGroup: any) => existingGroup._id === newMessageGroup._id,
    //   );
    //   // let count;

    //   if (existingGroupIndex !== -1) {
    //     // count = count + 1;
    //     console.warn('IDDDDDDDD', newMessageGroup._id, count);

    //     // Merge messages and set _id to empty string if date already exists
    //     // state.data[existingGroupIndex].messages = [
    //     //   ...newMessageGroup.messages,
    //     //   ...state.data[existingGroupIndex].messages,
    //     // ];
    //     // newMessageGroup._id = ''; // Set _id to empty string
    //   }
    // });

    // Prepend new messages to the state
    // state.data = [...newMessages, ...state.data];
    // state.count = action.payload.totalMessage;

    // return state;

    // msg = action.payload.messages;
    // state.data = [...msg, ...state.data];
    // state.count = action.payload.totalMessage;
    // return state;
    // if (state.chatFilter.page === 1) {
    msg = action.payload.messages || [];
    state.data = [...msg, ...state.data];
    // Handle both old (totalMessage) and new (total/count) API response formats
    state.count =
      action.payload.totalMessage ??
      action.payload.total ??
      action.payload.count ??
      state.count;
    state.loader = true;
    // return state;
    // } else if (state.chatFilter.page > 1) {
    //   console.warn('PAGE 3');

    //   const newMessages = action.payload.messages;
    //   // if (!newMessages || !Array.isArray(newMessages)) {
    //   //   console.warn('Invalid new messages:', newMessages);
    //   //   return state;
    //   // }

    //   newMessages.forEach((newMessageGroup: any) => {
    //     const existingGroupIndex = state.data.findIndex(
    //       (existingGroup: any) => existingGroup._id === newMessageGroup._id,
    //     );

    //     if (existingGroupIndex !== -1) {
    //       // Merge messages without duplicates
    //       const existingMessages = state.data[existingGroupIndex].messages;
    //       const mergedMessages = [
    //         ...existingMessages,
    //         ...newMessageGroup.messages.filter(
    //           (newMsg: any) =>
    //             !existingMessages.some(
    //               (existingMsg: any) => existingMsg._id === newMsg._id,
    //             ),
    //         ),
    //       ];

    //       // Update the existing group with merged messages
    //       state.data[existingGroupIndex].messages = mergedMessages;
    //     } else {
    //       // If no existing group for the date, append the new group
    //       state.data.push(newMessageGroup);
    //     }

    //     // if (existingGroupIndex !== -1) {
    //     //   // Merge the new messages with the existing messages for the same date
    //     //   state.data[existingGroupIndex].messages = [
    //     //     ...newMessageGroup.messages,
    //     //     ...state.data[existingGroupIndex].messages,
    //     //   ];
    //     //   return state;
    //     // } else {
    //     //   msg = action.payload.messages;
    //     //   state.data = [...msg, ...state.data];
    //     //   // If no existing group for the date, append the new group
    //     //   // state.data.push(newMessageGroup);
    //     // }
    //   });
    //   state.count = action.payload.totalMessage;
    // }
  } else if (state.statusUpdate) {
    state.loader = false;
    const socketData = action.payload;
    // Find the correct day group in the messages array
    const messageGroupIndex = state.data.findIndex((messageGroup: any) => {
      return messageGroup.messages.some(
        (message: any) => message._id === socketData._id,
      );
    });

    if (messageGroupIndex !== -1) {
      // Find the specific message by _id within the messages array
      const messageIndex = state.data[messageGroupIndex].messages.findIndex(
        (message: any) => message._id === socketData._id,
      );

      if (messageIndex !== -1) {
        // Create new references to ensure React detects the change and re-renders
        const updatedMessage = {
          ...state.data[messageGroupIndex].messages[messageIndex],
          status: socketData.status,
        };
        const updatedMessages = [
          ...state.data[messageGroupIndex].messages.slice(0, messageIndex),
          updatedMessage,
          ...state.data[messageGroupIndex].messages.slice(messageIndex + 1),
        ];
        const updatedGroup = {
          ...state.data[messageGroupIndex],
          messages: updatedMessages,
        };
        state.data = [
          ...state.data.slice(0, messageGroupIndex),
          updatedGroup,
          ...state.data.slice(messageGroupIndex + 1),
        ];
      }
    }
    // Silently ignore status updates for messages not yet in state
    state.statusUpdate = false;
    return state;
  } else {
    state.loader = false;
    let msg = action.payload;

    // Ensure createdAt exists, fallback to current date if missing
    const rawCreatedAt =
      msg?.createdAt || msg?.timestamp || new Date().toISOString();
    const createdAtDate = new Date(rawCreatedAt).toISOString().split('T')[0];
    const messageIndex = state.data
      .map((messageGroup: any) => messageGroup._id)
      .lastIndexOf(createdAtDate);

    if (messageIndex !== -1) {
      // Insert the result object into the existing nested messages array
      // Create new array reference to trigger re-render
      state.data[messageIndex].messages = [
        ...state.data[messageIndex].messages,
        msg,
      ];
    } else {
      // If no matching _id is found, create a new object in messages array
      state.data = [
        ...state.data,
        {
          _id: createdAtDate,
          messages: [msg],
        },
      ];
    }
    state.flag = false;
    return state;
  }
  // state.data = [...msg, ...state.data];
  // state.count = action.payload.totalMessage;
  // return state;
};
const setChatFlag = (state: any, action: PayloadAction<any>) => {
  state.flag = action.payload;
  return state;
};

const setStatusUpdate = (state: any, action: PayloadAction<any>) => {
  state.statusUpdate = action.payload;
  return state;
};

const setChatFilter = (state: InitialState, action: PayloadAction<any>) => {
  state.chatFilter = action.payload;
  return state;
};

const setChatEmptyMessagest = (
  state: InitialState,
  action: PayloadAction<{count: number; data: []}>,
) => {
  // console.warn('token', action.payload);

  state.count = 0;
  state.data = [];
};
const sendChatMessages = (state: any, action: PayloadAction<any>) => state;

const setTemplateMessages = (state: any, action: PayloadAction<any>) => {
  // state.data = [...action.payload.messages, ...state.data];
  state.count = action.payload;
  return state;
};
const setTemplates = (state: any, action: PayloadAction<any>) => {
  // state.data = [...action.payload.messages, ...state.data];
  state.templates = action.payload;
  return state;
};
const setMedia = (state: any, action: PayloadAction<any>) => {
  // state.data = [...action.payload.messages, ...state.data];
  state.media = action.payload;
  return state;
};
const setMediaTemplate = (state: InitialState, action: PayloadAction<any>) => {
  // state.data = [...action.payload.messages, ...state.data];

  state.mediaTemplate = action.payload;
  return state;
};
const setChatSerachCount = (
  state: InitialState,
  action: PayloadAction<any>,
) => {
  state.searchCount = action.payload;
  return state;
};

const profileUpdate = (state: any, action: PayloadAction<any>) => state;
const profileLabel = (state: any) => state;
const setProfileLabel = (state: any, action: PayloadAction<any>) => {
  state.label = action.payload;
  return state;
};
const profileLabelAddUpdate = (
  state: any,
  action: PayloadAction<{id: string}>,
) => state;
const blockUnblock = (state: any, action: PayloadAction<{id: string}>) => state;
const toggleChatStatus = (
  state: any,
  action: PayloadAction<{
    chatId: string;
    isOpen: boolean;
    phone_number_id: string;
  }>,
) => state;
const fetchClientUsers = (state: any) => state;
const setClientUsersList = (state: any, action: PayloadAction<any>) => {
  state.clientUsers = action.payload;
  return state;
};
const userAssign = (
  state: any,
  action: PayloadAction<{chatId: string; userIdsToAssign: []}>,
) => state;
const fetchMediaFile = (state: any, action: PayloadAction<any>) => state;
const fetchCatalog = (state: any) => state;

const setCatalogList = (state: InitialState, action: PayloadAction<any>) => {
  state.catalog = action.payload;
  return state;
};
const setQuickMessages = (
  state: InitialState,
  action: PayloadAction<QuickMessages[]>,
) => {
  state.quickMessages = action.payload;
  return state;
};

const fetchReminders = (state: any, action: PayloadAction<string>) => state;
const setReminders = (state: any, action: PayloadAction<any[]>) => {
  state.reminders = action.payload;
  return state;
};
const createReminder = (state: any, action: PayloadAction<any>) => state;
const addReminder = (state: any, action: PayloadAction<any>) => {
  state.reminders = [action.payload, ...state.reminders];
  return state;
};
const deleteReminder = (state: any, action: PayloadAction<string>) => state;
const removeReminder = (state: any, action: PayloadAction<string>) => {
  state.reminders = state.reminders.filter(
    (r: any) => r._id !== action.payload,
  );
  return state;
};

const chat = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChatSerachCount,
    setMediaTemplate,
    setChatFlag,
    setChaMessagest,
    fetchChatMessages,
    setChatFilter,
    setChatEmptyMessagest,
    sendChatMessages,
    setStatusUpdate,
    fetchLastChatMessages,
    fetchTemplateMessages,
    setTemplateMessages,
    setTemplates,
    setMedia,
    fetchChatSearch,
    profileUpdate,
    profileLabel,
    setProfileLabel,
    profileLabelAddUpdate,
    blockUnblock,
    toggleChatStatus,
    fetchClientUsers,
    setClientUsersList,
    userAssign,
    fetchMediaFile,
    fetchCatalog,
    setCatalogList,
    fetchQuickMessages,
    setQuickMessages,
    fetchReminders,
    setReminders,
    createReminder,
    addReminder,
    deleteReminder,
    removeReminder,
  },
});

export {chat};
