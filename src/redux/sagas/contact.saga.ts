import {AxiosResponse} from 'axios';
import {call, put, takeEvery} from 'redux-saga/effects';
import {contactListRequest} from '../../services/api/contactRequest';
import {contact} from '../slices/contact.slice';
import {loader} from '../slices/loader.slice';
function* contactListSaga(action: any) {
  yield put(loader.actions.setLoader({loading: true}));
  try {
    const response: AxiosResponse = yield call(
      contactListRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      if (action.payload.flag || action.payload.search) {
        yield put(contact.actions.setEmptyContactList({data: []}));
      }
      yield put(contact.actions.setContactList(response.data));
      let hasNext = false;
      if (response.data.isLoadMore && response.data.resultTotal >= 10) {
        hasNext = true;
      }
      yield put(
        contact.actions.setContactFilter({
          page: action.payload.page,
          hasNextPage: hasNext,
        }),
      );
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
    console.error(e);
  }
}

function* contactSaga() {
  yield takeEvery('contact/fetchContactList', contactListSaga);
}

export default contactSaga;
