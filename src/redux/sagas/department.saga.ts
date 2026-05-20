import {AxiosResponse} from 'axios';
import {call, put, takeEvery} from 'redux-saga/effects';
import {fetchDepartmentsRequest} from '../../services/api/chatRequests';
import {departmentSlice} from '../slices/department.slice';

function* fetchDepartmentsSaga() {
  try {
    const response: AxiosResponse = yield call(fetchDepartmentsRequest);
    if (response && response.status === 200) {
      yield put(
        departmentSlice.actions.setDepartments(response.data.departments || []),
      );
    } else {
      yield put(departmentSlice.actions.setDepartments([]));
    }
  } catch (e) {
    yield put(departmentSlice.actions.setDepartments([]));
  }
}

function* departmentSaga() {
  yield takeEvery('department/fetchDepartments', fetchDepartmentsSaga);
}

export default departmentSaga;
