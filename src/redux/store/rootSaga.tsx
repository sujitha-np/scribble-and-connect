import {all} from 'redux-saga/effects';
import appSaga from '../sagas/app.saga';
import authSaga from '../sagas/auth.saga';
import chatListsSaga from '../sagas/chatList.saga';
import chatSaga from '../sagas/chat.saga';
import contactSaga from '../sagas/contact.saga';
import departmentSaga from '../sagas/department.saga';
import quickAssistSaga from '../sagas/quickAssist.saga';

export default function* rootSaga() {
  yield all([
    appSaga(),
    authSaga(),
    chatListsSaga(),
    chatSaga(),
    contactSaga(),
    departmentSaga(),
    quickAssistSaga(),
  ]);
}
