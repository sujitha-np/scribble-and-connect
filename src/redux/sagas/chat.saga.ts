import {takeEvery, put, call, select} from 'redux-saga/effects';
import {SET_THEME_COLOR} from '../actions/app.actions';
import appSlice from '../slices/app.slice';
import {AxiosResponse} from 'axios';
import {
  blockUnblockRequest,
  catalogRequest,
  chagtMessagesRequest,
  chagtMessagesSearchRequest,
  createReminderRequest,
  deleteReminderRequest,
  fetchMediaFileRequest,
  getClientUsersRequest,
  getRemindersRequest,
  lastMessagesRequest,
  profileAddLabelRequest,
  profileDetaiilsRequest,
  profileLabelRequest,
  profileQuickMessagesRequest,
  profileUpdate,
  sendMessagesRequest,
  templateRequest,
  toggleChatStatusRequest,
  userAssignRequest,
} from '../../services/api/chatRequests';
import {chat, QuickMessages} from '../slices/chat.slice';
import {RootState} from '../store/rootReducer';
import {ALERT_TYPE, Toast} from '../../components/AlertComponent';
import {goBack, navigate} from '../../utils/navigation';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {loader} from '../slices/loader.slice';
import {PayloadAction} from '@reduxjs/toolkit';
const getChatFilter = (state: RootState) => state.chat.chatFilter;
function* fetchChatMessages(action: any) {
  if (action.payload.outgoing) {
    yield put(chat.actions.setChatEmptyMessagest({data: [], count: 0}));
  }

  try {
    const response: AxiosResponse = yield call(
      chagtMessagesRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      // Debug: Log the actual API response structure
      console.log(
        '📬 Chat Messages API Response:',
        JSON.stringify(response.data, null, 2).substring(0, 1000),
      );

      // Normalize response to ensure it has the expected structure
      let normalizedData = response.data;

      // Handle different possible API response structures:
      // 1. { messages: [...], totalMessage: N } - old format
      // 2. { data: [...], total: N } - new format with data array
      // 3. { data: { messages: [...] }, total: N } - nested data format
      // 4. Direct array of messages

      if (Array.isArray(response.data)) {
        // Response is directly an array of message groups
        normalizedData = {
          messages: response.data,
          totalMessage: response.data.length,
        };
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        // Response has data property containing the messages array
        normalizedData = {
          messages: response.data.data,
          totalMessage:
            response.data.total ??
            response.data.count ??
            response.data.data.length,
        };
      } else if (
        response.data?.data?.messages &&
        Array.isArray(response.data.data.messages)
      ) {
        // Nested data.messages structure
        normalizedData = {
          messages: response.data.data.messages,
          totalMessage:
            response.data.data.totalMessage ??
            response.data.total ??
            response.data.count,
        };
      }
      // If response.data already has messages property, use as-is

      console.log(
        '📬 Normalized messages count:',
        normalizedData?.messages?.length || 0,
      );

      yield put(chat.actions.setChaMessagest(normalizedData));
      yield put(
        chat.actions.setChatFilter({
          page: action.payload.page,
        }),
      );
    }
  } catch (e) {
    console.error('❌ fetchChatMessages error:', e);
  }
}

function* sendChatMessages(action: any) {
  yield put(loader.actions.setLoader({loading: true}));

  try {
    const response: AxiosResponse = yield call(
      sendMessagesRequest,
      action.payload.payload || action.payload.formData,
    );

    console.log(
      '📤 [SAGA] sendChatMessages response:',
      response?.status,
      JSON.stringify(response?.data, null, 2),
    );

    if (response && (response.status === 200 || response.status === 201)) {
      if (action.payload.mode === 'template') {
        navigate(authStackEnum.CHAT, {key: action.payload.id});
      }

      // Add the sent message to chat state from API response
      const messageData =
        response?.data?.result ??
        response?.data?.data ??
        response?.data?.message ??
        response?.data;
      console.log(
        '📤 [SAGA] messageData to add:',
        JSON.stringify(messageData, null, 2),
      );
      if (messageData && messageData._id) {
        yield put(chat.actions.setChatFlag(true));
        yield put(chat.actions.setChaMessagest(messageData));
      }
    }
    yield put(loader.actions.setLoader({loading: false}));
    yield put(chat.actions.setMediaTemplate(null));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
    console.error('📤 [SAGA] sendChatMessages error:', e);
  }
}

function* fetchLastChatMessages(action: any) {
  yield put(chat.actions.setChatFlag(true));

  try {
    const response: AxiosResponse = yield call(
      lastMessagesRequest,
      action.payload.id,
    );
    if (response && response.status === 200) {
      // Debug: Log the last message API response
      console.log(
        '📩 Last Message API Response:',
        JSON.stringify(response.data, null, 2).substring(0, 500),
      );

      const chatFilter: any = yield select(getChatFilter);

      if (chatFilter.page > 1 && action.payload.key) {
        yield put(
          chat.actions.fetchChatMessages({
            page: 1,
            id: action.payload.key?.chat?._id,
            outgoing: true,
          }),
        );

        yield put(
          chat.actions.setChatFilter({
            page: 1,
          }),
        );
      } else {
        // Handle both old (message) and new (data/messages) API response formats
        // The API can return: { message: {...} }, { data: {...} }, or directly the message object
        let messageData =
          response?.data?.message ?? response?.data?.data ?? response?.data;

        // CRITICAL FIX: Normalize the incoming message to match the expected format
        // The API returns message.message.type but the UI expects message_type at root level
        // Also ensure createdAt exists (API may return created_at or have timestamp in message.timestamp)
        if (messageData && typeof messageData === 'object') {
          // Extract message_type from message.message.type if not already present
          if (!messageData.message_type && messageData.message?.type) {
            messageData.message_type = messageData.message.type;
          }

          // Special handling for location messages - detect by location data presence
          if (!messageData.message_type && messageData.message?.location) {
            messageData.message_type = 'location';
            console.log(
              '📍 [SAGA] Detected location message from location data',
            );
          }

          // Check for interactive message responses
          if (!messageData.message_type && messageData.message?.interactive) {
            messageData.message_type = 'interactive';
            console.log('🔄 [SAGA] Detected interactive message');
          }

          // Ensure createdAt exists (required by the reducer to group messages by date)
          if (!messageData.createdAt) {
            // Try different possible date fields from the API
            messageData.createdAt =
              messageData.created_at ??
              messageData.updatedAt ??
              messageData.updated_at ??
              messageData.message?.timestamp ??
              new Date().toISOString();
          }

          console.log(
            '📩 Normalized last message - type:',
            messageData.message_type,
            'createdAt:',
            messageData.createdAt,
          );
        }

        yield put(chat.actions.setChaMessagest(messageData));
      }
    }
    yield put(chat.actions.setChatFlag(false));
  } catch (e) {
    yield put(chat.actions.setChatFlag(false));
    console.error('❌ fetchLastChatMessages error:', e);
  }
}
function* fetchTemplateMessages(action: any) {
  try {
    const phoneNumberId = action?.payload?.phoneNumberId;
    const response: AxiosResponse = yield call(templateRequest, phoneNumberId);
    if (response && response.status === 200) {
      yield put(chat.actions.setTemplates(response?.data.templates));
    }
  } catch (e) {
    console.error(e);
  }
}
function* chatListChatSearchSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      chagtMessagesSearchRequest,
      action.payload.chatId,
      action.payload.search,
    );
    if (response && response.status === 200) {
      yield put(chat.actions.setChatSerachCount(response.data.count));
    }
  } catch (e) {
    console.error(e);
  }
}
function* chatprofileUpdateSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(profileUpdate, action.payload);
    if (response && response.status === 200) {
      let payload = {id: response.data.contact?._id, page: 1};
      yield put(chat.actions.fetchChatMessages(payload));
      navigate(authStackEnum.CHAT, {key: response.data.contact});
    }
  } catch (e) {
    console.error(e);
  }
}

function* fetchProfileLabelSaga() {
  try {
    const response: AxiosResponse = yield call(profileLabelRequest);
    if (response && response.status === 200) {
      yield put(chat.actions.setProfileLabel(response.data.data));
    }
  } catch (e) {
    console.error(e);
  }
}
function* profileAddLabelSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      profileAddLabelRequest,
      action.payload,
    );
    if (response && response.status === 200) {
    }
  } catch (e) {
    console.error(e);
  }
}

function* blockUnblockSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      blockUnblockRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      // yield put(chat.actions.fetchChatMessages(payload));
      navigate(authStackEnum.CHAT, {key: response.data.data});
    }
  } catch (e) {
    console.error(e);
  }
}

function* toggleChatStatusSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      toggleChatStatusRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      const updatedChat = response.data?.data || response.data?.chat;
      if (updatedChat) {
        navigate(authStackEnum.CHAT, {key: updatedChat});
      }
    }
  } catch (e) {
    console.error(e);
  }
}
function* getClientUsersSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(getClientUsersRequest);

    if (response && response.status === 200) {
      yield put(
        chat.actions.setClientUsersList(response?.data?.assignableUsers),
      );
    }
  } catch (e) {
    console.error(e);
  }
}

function* userAssignSaga(
  action: PayloadAction<{chatId: string; userIdsToAssign: []}>,
) {
  try {
    const response: AxiosResponse = yield call(
      userAssignRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      navigate(authStackEnum.CHAT, {key: response.data.chat});
    }
  } catch (e) {
    console.error(e);
  }
}

function* fetchMediaFileSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      fetchMediaFileRequest,
      action.payload.mediaId,
    );
    if (response && response.status === 200) {
      // navigate(authStackEnum.CHAT, {key: response.data.chat});
    }
  } catch (e) {
    console.error(e);
  }
}
function* fetchCatalogSaga() {
  // action: any,
  try {
    const response: AxiosResponse = yield call(catalogRequest);
    if (response && response.status === 200) {
      yield put(chat.actions.setCatalogList(response?.data?.data));
    }
  } catch (e) {
    console.error(e);
  }
}

function* quickMessagesSaga() {
  try {
    const response: AxiosResponse = yield call(profileQuickMessagesRequest);
    if (response && response.status === 200) {
      yield put(chat.actions.setQuickMessages(response?.data?.quickMessages));
    }
  } catch (e) {
    console.error(e);
  }
}

function* fetchRemindersSaga(action: PayloadAction<string>) {
  try {
    const response: AxiosResponse = yield call(
      getRemindersRequest,
      action.payload,
    );
    if (response && (response.status === 200 || response.status === 201)) {
      yield put(chat.actions.setReminders(response.data?.data || []));
    }
  } catch (e) {
    console.error(e);
  }
}

function* createReminderSaga(action: any) {
  try {
    const response: AxiosResponse = yield call(
      createReminderRequest,
      action.payload,
    );
    if (response && (response.status === 200 || response.status === 201)) {
      yield put(chat.actions.addReminder(response.data?.data));
    }
  } catch (e) {
    console.error(e);
  }
}

function* deleteReminderSaga(action: PayloadAction<string>) {
  try {
    const response: AxiosResponse = yield call(
      deleteReminderRequest,
      action.payload,
    );
    if (response && (response.status === 200 || response.status === 204)) {
      yield put(chat.actions.removeReminder(action.payload));
    }
  } catch (e) {
    console.error(e);
  }
}

function* chatSaga() {
  yield takeEvery('chat/fetchChatMessages', fetchChatMessages);
  yield takeEvery('chat/sendChatMessages', sendChatMessages);
  yield takeEvery('chat/fetchLastChatMessages', fetchLastChatMessages);
  yield takeEvery('chat/fetchTemplateMessages', fetchTemplateMessages);
  yield takeEvery('chat/fetchChatSearch', chatListChatSearchSaga);
  yield takeEvery('chat/profileUpdate', chatprofileUpdateSaga);
  yield takeEvery('chat/profileLabel', fetchProfileLabelSaga);
  yield takeEvery('chat/profileLabelAddUpdate', profileAddLabelSaga);
  yield takeEvery('chat/blockUnblock', blockUnblockSaga);
  yield takeEvery('chat/toggleChatStatus', toggleChatStatusSaga);
  yield takeEvery('chat/fetchClientUsers', getClientUsersSaga);
  yield takeEvery('chat/userAssign', userAssignSaga);
  yield takeEvery('chat/fetchMediaFile', fetchMediaFileSaga);
  yield takeEvery('chat/fetchCatalog', fetchCatalogSaga);
  yield takeEvery('chat/fetchQuickMessages', quickMessagesSaga);
  yield takeEvery('chat/fetchReminders', fetchRemindersSaga);
  yield takeEvery('chat/createReminder', createReminderSaga);
  yield takeEvery('chat/deleteReminder', deleteReminderSaga);
}

export default chatSaga;
