import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Fallback BASE_URL - hardcoded to ensure app works even if env config fails
const FALLBACK_BASE_URL = 'https://gatewayglobal.scribbleandconnect.com/api/v1';

// Get BASE_URL from react-native-config or use fallback
const getBaseUrl = (): string => {
  try {
    // Try to dynamically require react-native-config to avoid crash if native module is broken
    const Config = require('react-native-config').default;
    if (Config && Config.BASE_URL) {
      console.log('✅ Using Config BASE_URL:', Config.BASE_URL);
      return Config.BASE_URL;
    }
  } catch (error) {
    console.warn('⚠️ react-native-config failed to load, using fallback URL');
  }
  console.log('✅ Using fallback BASE_URL:', FALLBACK_BASE_URL);
  return FALLBACK_BASE_URL;
};

const BASE_URL = getBaseUrl();

const apiBody = {
  baseURL: BASE_URL,
};

const request = axios.create(apiBody);

// Request Interceptor - Log all outgoing requests
request.interceptors.request.use(
  async config => {
    const token = await AsyncStorage.getItem('token');
    const tenantID = await AsyncStorage.getItem('tenantID');
    
    if (token) {
      const parsedToken = JSON.parse(token);
      config.headers.Authorization = `Bearer ${parsedToken}`;

      if (tenantID) {
        // Remove quotes if present (AsyncStorage stores as JSON string)
        const cleanTenantID = tenantID.replace(/^"|"$/g, '');
        config.headers['X-Tenant-ID'] = cleanTenantID;
      }
    } else {
      console.warn('⚠️ Token missing');
    }

    // Log the request
    console.log('\n========== API REQUEST ==========');
    console.log('🌐 URL:', config.baseURL + config.url);
    console.log('📡 Method:', config.method?.toUpperCase());
    console.log('📦 Params:', JSON.stringify(config.params || {}, null, 2));
    if (config.data) {
      console.log('📤 Body:', JSON.stringify(config.data, null, 2).substring(0, 500));
    }
    console.log('🔑 Headers:', {
      Authorization: config.headers.Authorization ? 'Bearer ***' : 'Not set',
      'X-Tenant-ID': config.headers['X-Tenant-ID'] || 'Not set',
    });
    console.log('=================================\n');

    return config;
  },
  error => {
    console.log('\n========== REQUEST ERROR ==========');
    console.log('❌ Request Error:', error.message);
    console.log('===================================\n');
    return Promise.reject(error);
  }
);

// Response Interceptor - Log all responses
request.interceptors.response.use(
  response => {
    console.log('\n========== API RESPONSE ==========');
    console.log('✅ URL:', response.config.url);
    console.log('📊 Status:', response.status, response.statusText);
    console.log('📥 Data Preview:', JSON.stringify(response.data, null, 2).substring(0, 1000));
    if (JSON.stringify(response.data).length > 1000) {
      console.log('... (response truncated, total length:', JSON.stringify(response.data).length, ')');
    }
    console.log('==================================\n');
    return response;
  },
  error => {
    console.log('\n========== API ERROR ==========');
    console.log('❌ URL:', error.config?.url);
    console.log('❌ Status:', error.response?.status);
    console.log('❌ Error Message:', error.message);
    console.log('❌ Response Data:', JSON.stringify(error.response?.data, null, 2));
    console.log('================================\n');
    return Promise.reject(error);
  }
);

export { request, BASE_URL };
