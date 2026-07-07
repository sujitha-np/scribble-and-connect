import {takeEvery, put, call} from 'redux-saga/effects';
import {SET_THEME_COLOR} from '../actions/app.actions';
import appSlice from '../slices/app.slice';
import {AxiosResponse} from 'axios';
import {authEndPoint} from '../../services/enums/authEndpoint';
import {
  authRequest,
  forgotPswdSendOtpRequest,
  resetPasswordRequest,
  verifyOtpRequest,
} from '../../services/api/authRequests';
import {authSlice} from '../slices/auth.slice';
import {loader} from '../slices/loader.slice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {navigate, resetNavigation} from '../../utils/navigation';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';

function* login(action: any) {
  console.log('=== LOGIN SAGA STARTED ===');
  console.log('Login Action Payload:', JSON.stringify(action.payload, null, 2));
  
  yield put(loader.actions.setLoader({loading: true}));
  try {
    const response: AxiosResponse = yield call(authRequest, action.payload);
    console.log('=== LOGIN SAGA RESPONSE ===');
    console.log('Response received:', response);
    console.log('Response status:', response?.status);
    console.log('Response data:', JSON.stringify(response?.data, null, 2));
    
    if (response && response.status === 200) {
      console.log('Login successful! Navigating to BOTTOMSTACK...');
      console.log('Token:', response.data?.token);
      console.log('TenantID:', response.data?.tenantID);
      
      resetNavigation({
        index: 0,
        routes: [{name: StacKEnum.BOTTOMSTACK}],
      });
      AsyncStorage.setItem('token', JSON.stringify(response.data.token));
      AsyncStorage.setItem('tenantID', JSON.stringify(response.data.tenantID));
      yield put(authSlice.actions.setAuthToken(response?.data?.token));
      yield put(authSlice.actions.setUser(response.data));
    } else {
      console.log('Login failed - response status is not 200 or response is falsy');
      console.log('Full response:', response);
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e: any) {
    console.log('=== LOGIN SAGA ERROR ===');
    console.log('Error:', e);
    console.log('Error message:', e?.message);
    yield put(loader.actions.setLoader({loading: false}));
  }
}

function* sendOtp(action: any) {
  yield put(loader.actions.setLoader({loading: true}));
  try {
    const response: AxiosResponse = yield call(
      forgotPswdSendOtpRequest,
      action.payload,
    );
    if (response && response.status === 200) {
      navigate(authStackEnum.OTPSCREEN);
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
  }
}
function* verifyOtp(action: any) {
  yield put(loader.actions.setLoader({loading: true}));
  try {
    const response: AxiosResponse = yield call(
      verifyOtpRequest,
      action.payload,
    );
    if (response && response.data.status === 'success') {
      navigate(authStackEnum.RESETPASSWRD);
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
  }
}

function* resetPassword(action: any) {
  yield put(loader.actions.setLoader({loading: true}));
  try {
    const response: AxiosResponse = yield call(
      resetPasswordRequest,
      action.payload,
    );
    if (response && response.data.status === 'success') {
      AsyncStorage.setItem('token', '');
      AsyncStorage.setItem('tenantID', '');
      yield put(authSlice.actions.setAuthToken(''));
      yield put(authSlice.actions.setUser(null));
      yield put(chatList.actions.setEmptyChatList({data: []}));
      resetNavigation({
        index: 0,
        routes: [{name: StacKEnum.AUTHSTACK}],
      });
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: 'Password reset successfully.Please login!',
      });
    }
    yield put(loader.actions.setLoader({loading: false}));
  } catch (e) {
    yield put(loader.actions.setLoader({loading: false}));
  }
}
function* authSaga() {
  yield takeEvery('authSlice/login', login);
  yield takeEvery('authSlice/sendOtp', sendOtp);
  yield takeEvery('authSlice/verifyOtp', verifyOtp);
  yield takeEvery('authSlice/resetPassword', resetPassword);
}

export default authSaga;
