import axios from 'axios';
import {Appconfig} from '../../config/config';
import {authEndPoint} from '../enums/authEndpoint';
import {
  loginInterface,
  resetPasswrdInterfaces,
  sendOtpInterface,
  verifyOtpInterface,
} from '../interfaces/loginInterfaces';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {request} from '../requests/request';

/**
 * Login precheck axios request.
 * @param {loginInterface} body Request body.
 * @returns Axios response.
 */
export const authRequest = async (body: loginInterface) => {
  const url = `${Appconfig.BASE_URL}/${authEndPoint.login}`;
  console.log('=== LOGIN API REQUEST ===' );
  console.log('Login URL:', url);
  console.log('Login Request Body:', JSON.stringify(body, null, 2));
  
  const response = await axios
    .post(url, body)
    .then(result => {
      console.log('=== LOGIN API SUCCESS ===' );
      console.log('Login Response Status:', result.status);
      console.log('Login Response Data:', JSON.stringify(result.data, null, 2));
      return result;
    })
    .catch(error => {
      console.log('=== LOGIN API ERROR ===' );
      console.log('Login Error:', error);
      console.log('Login Error Response:', error.response);
      console.log('Login Error Response Data:', error.response?.data);
      console.log('Login Error Response Status:', error.response?.status);
      console.warn(error);
      if (error.response?.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message,
        });
      }
      return false;
    });
  
  console.log('Login Final Response:', response);
  return response;
};

/**
 * Forgot password otp axios request.
 * @param {loginInterface} body Request body.
 * @returns Axios response.
 */
export const forgotPswdSendOtpRequest = async (body: sendOtpInterface) => {
  const response = await request
    .post(authEndPoint.sendOtp, body)
    .then(result => {
      return result;
    })
    .catch(error => {
      console.warn(error);
      if (error.response.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message,
        });
      }
      return false;
    });
  return response;
};

/**
 * Forgot password verify otp axios request.
 * @param {verifyOtpInterface} body Request body.
 * @returns Axios response.
 */
export const verifyOtpRequest = async (body: verifyOtpInterface) => {
  const response = await request
    .post(authEndPoint.verifyOtp, body)
    .then(result => {
      return result;
    })
    .catch(error => {
      console.warn(error);
      if (error.response.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message,
        });
      }
      return false;
    });
  return response;
};
/**
 * Reset password axios request.
 * @param {resetPasswrdInterfaces} body Request body.
 * @returns Axios response.
 */
export const resetPasswordRequest = async (body: resetPasswrdInterfaces) => {
  const response = await request
    .post(authEndPoint.resetPassword, body)
    .then(result => {
      return result;
    })
    .catch(error => {
      console.warn(error);
      if (error.response.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message,
        });
      }
      return false;
    });
  return response;
};
