import {AxiosResponse} from 'axios';
import {call, put, select, takeEvery} from 'redux-saga/effects';
import {
  addContactRequest,
  buisnessRequest,
  chatNewRequest,
  chatRequest,
  profileDetaiilsRequest,
} from '../../services/api/chatRequests';
import {chatList} from '../slices/chatList.slice';
import {RootState} from '../store/rootReducer';
import {loader} from '../slices/loader.slice';
import {navigate} from '../../utils/navigation';
import {authStackEnum} from '../../enums/route.enums';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {contact} from '../slices/contact.slice';
import {chat} from '../slices/chat.slice';
const getChatFilter = (state: RootState) => state.chatList.chatFilter;
function* chatListSaga(action: any) {
  if (!action.payload.isMsgRecieved) {
    yield put(loader.actions.setLoader({loading: true}));
  }

  try {
    const response: AxiosResponse = yield call(chatRequest, action.payload);
    if (response && response.status === 200) {
      // Only clear list when NOT loading more (no cursor = fresh load)
      const isLoadingMore = !!action.payload.cursor;
      if (!isLoadingMore) {
        yield put(chatList.actions.setEmptyChatList({data: []}));
      }
      const chatFilter: any = yield select(getChatFilter);

      // Handle new API response structure
      const responseData = response.data;

      // Extract chat list - it could be in 'data' property or directly as array
      let chatArray: any[] = [];

      if (Array.isArray(responseData)) {
        chatArray = responseData;
      } else if (responseData.data && Array.isArray(responseData.data)) {
        chatArray = responseData.data;
      } else if (responseData.chats && Array.isArray(responseData.chats)) {
        chatArray = responseData.chats;
      } else if (responseData.chats && typeof responseData.chats === 'object') {
        // chats may be a single chat object or an object keyed by index
        if (responseData.chats._id) {
          chatArray = [responseData.chats];
        } else {
          chatArray = Object.values(responseData.chats).filter(
            (item: any) => item && typeof item === 'object' && item._id,
          );
        }
      } else if (responseData.result && Array.isArray(responseData.result)) {
        chatArray = responseData.result;
      } else {
        // If the response has numbered keys (0, 1, 2...) and other properties like pageInfo
        // Extract only the chat items (filter out pageInfo, status, etc.)
        const excludeKeys = [
          'pageInfo',
          'status',
          'totalUnreadCount',
          'message',
        ];
        const numericKeys = Object.keys(responseData).filter(
          key => !excludeKeys.includes(key) && !isNaN(Number(key)),
        );
        chatArray = numericKeys.map(key => responseData[key]);
      }

      if (chatArray.length > 0) {
        // console.log('📄 First chat item:', JSON.stringify(chatArray[0], null, 2).substring(0, 500));
      }

      // Transform flat chat objects to the expected format: { chat: {...}, messageCount: 0 }
      const transformedData = chatArray.map((chatItem: any) => ({
        chat: chatItem,
        messageCount: chatItem.unreadCount || 0,
      }));

      if (transformedData.length > 0) {
        console.log('📊 Loaded', transformedData.length, 'chats');
      }

      yield put(chatList.actions.setChatList(transformedData));

      // Handle new pagination structure (pageInfo.hasNextPage instead of isLoadMore)
      const totalCount =
        responseData.totalUnreadCount || responseData.totalChat || 0;
      yield put(chatList.actions.setContactCount(totalCount));

      let hasNext = false;
      if (responseData.pageInfo?.hasNextPage || responseData.isLoadMore) {
        hasNext = true;
      }

      // Store the startCursor for "load more" functionality (API uses startCursor for next page)
      const startCursor = responseData.pageInfo?.startCursor || '';

      console.log('📌 Pagination Info:');
      console.log('  - hasNextPage:', hasNext);
      console.log('  - startCursor:', startCursor);
      console.log('  - Current chatFilter.endCursor:', chatFilter?.endCursor);

      yield put(
        chatList.actions.setChatFilter({
          ...chatFilter,
          page: (action.payload.page || 1) + 1, // Increment page for tracking
          hasNextPage: hasNext,
          endCursor: startCursor, // Store startCursor for next page load
        }),
      );
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
  }
}

// function* contactListSaga(action: any) {
//   try {
//     const response: AxiosResponse = yield call(
//       contactSearchRequest,
//       action.payload.search,
//     );
//     // if()
//     if (response && response.status === 200) {
//       yield put(chatList.actions.setChatList(response.data.contacts));
//     }
//   } catch (e) {
//     console.error(e);
//   }
// }

function* newChatSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(chatNewRequest, action.payload);
    console.warn('payloadmkk', action.payload);
    if (response && response.status === 200) {
      // Clear previous messages
      yield put(chat.actions.setChatEmptyMessagest({count: 0, data: []}));

      // Fetch new chat messages
      let payload = {id: response.data.chat._id, page: 1};
      yield put(chat.actions.fetchChatMessages(payload));

      navigate(authStackEnum.CHAT, {key: response.data.chat});
      // yield put(chatList.actions.setNewChat(response.data.result));
    }
    // yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    // yield put(loader.actions.setLoader({loading: false}));
  }
}

function* featchBuisnessProfile() {
  try {
    const response: AxiosResponse = yield call(buisnessRequest);
    if (response && response.status === 200) {
      // Handle new API structure: { business_profile: { data: [...] }, ... }
      const profileData = response.data?.business_profile || response.data;
      yield put(chatList.actions.setBuissnessProfileData(profileData));
    }
  } catch (e) {
    console.error(e);
  }
}

function* addContactSaga(action: any) {
  yield put(loader.actions.setLoader({loading: true}));

  try {
    const response: AxiosResponse = yield call(
      addContactRequest,
      action.payload.payload,
    );
    if (response && response.status === 200) {
      let payload = {
        page: 1,
        hasNextPage: false,
        flag: true,
      };
      yield put(chatList.actions.setChatFilter(payload));
      yield put(chatList.actions.fetchChatList(payload));
      if (action.payload?.screen === 'homeScreen') {
        navigate(authStackEnum.HOME);
      } else {
        navigate(authStackEnum.CONTACTS);
      }
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: 'Contact added succesfully',
      });
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
  }
}

function* fetchProfileDetailsSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(profileDetaiilsRequest);
    if (response && response.status === 200) {
      yield put(chatList.actions.setBuissnessProfileDetails(response.data));
    }
  } catch (e) {
    console.error(e);
  }
}

function* chatListsSaga() {
  yield takeEvery('chatList/fetchChatList', chatListSaga);
  yield takeEvery('chatList/featchBuisnessProfile', featchBuisnessProfile);
  yield takeEvery('chatList/addContact', addContactSaga);
  yield takeEvery(
    'chatList/featchBuisnessProfileDetails',
    fetchProfileDetailsSaga,
  );
  yield takeEvery('chatList/fetchNewChat', newChatSaga);
}

export default chatListsSaga;
