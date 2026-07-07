import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetNavigation } from '../../utils/navigation';
import { StacKEnum } from '../../enums/route.enums';

// Fallback BASE_URL - hardcoded to ensure app works even if env config fails
const FALLBACK_BASE_URL = 'https://gatewayglobal.scribbleandconnect.com/api/v1';

// Get BASE_URL from react-native-config or use fallback
const getBaseUrl = (): string => {
  try {
    // Try to dynamically require react-native-config to avoid crash if native module is broken
    const Config = require('react-native-config').default;
    if (Config && Config.BASE_URL) {
      return Config.BASE_URL;
    }
  } catch (error) {
    // Silent catch
  }
  return FALLBACK_BASE_URL;
};

const BASE_URL = getBaseUrl();

const apiBody = {
  baseURL: BASE_URL,
};

const request = axios.create(apiBody);

// Request Interceptor - Log and attach headers
request.interceptors.request.use(
  async config => {
    let token = null;
    let tenantID = null;

    try {
      // Dynamically require to avoid circular dependency
      const { store } = require('../../redux/store/store');
      const state = store.getState();
      token = state.authSlice?.token;
      tenantID = state.authSlice?.user?.tenantID;
    } catch (e) {
      console.log('Could not get auth from store in interceptor:', e);
    }

    // Fallback to AsyncStorage if not in store
    if (!token) {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        try {
          token = JSON.parse(storedToken);
        } catch (err) {
          token = storedToken;
        }
      }
    }

    if (!tenantID) {
      const storedTenant = await AsyncStorage.getItem('tenantID');
      if (storedTenant) {
        tenantID = storedTenant.replace(/^"|"$/g, '');
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (tenantID) {
      config.headers['X-Tenant-ID'] = tenantID;
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle responses and errors
request.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    if (error.response && error.response.status === 401) {
      console.log('🚨 Unauthorized request (401) - Session expired. Logging out...');
      
      try {
        await AsyncStorage.setItem('token', '');
        await AsyncStorage.setItem('tenantID', '');
      } catch (e) {
        console.error('Failed to clear storage on 401:', e);
      }

      try {
        const { store } = require('../../redux/store/store');
        const { authSlice } = require('../../redux/slices/auth.slice');
        const { chatList } = require('../../redux/slices/chatList.slice');
        
        store.dispatch(authSlice.actions.setAuthToken(''));
        store.dispatch(authSlice.actions.setUser(null));
        store.dispatch(chatList.actions.setEmptyChatList({data: []}));
      } catch (e) {
        console.error('Failed to dispatch logout actions on 401:', e);
      }

      resetNavigation({
        index: 0,
        routes: [{name: StacKEnum.AUTHSTACK}],
      });
    }
    return Promise.reject(error);
  }
);

export { request, BASE_URL };
