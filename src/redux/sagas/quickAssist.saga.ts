import {AxiosResponse} from 'axios';
import {call, put, takeEvery} from 'redux-saga/effects';
import {fetchKeywordsRequest} from '../../services/api/chatRequests';
import {quickAssistSlice} from '../slices/quickAssist.slice';

function* fetchKeywordsSaga() {
  try {
    const response: AxiosResponse = yield call(fetchKeywordsRequest);
    if (response && response.status === 200) {
      yield put(
        quickAssistSlice.actions.setKeywords(
          response.data?.data?.keywords || [],
        ),
      );
    } else {
      yield put(quickAssistSlice.actions.setKeywords([]));
    }
  } catch (e) {
    yield put(quickAssistSlice.actions.setKeywords([]));
  }
}

function* quickAssistSaga() {
  yield takeEvery('quickAssist/fetchKeywords', fetchKeywordsSaga);
}

export default quickAssistSaga;
