// Fallback values in case @env fails to load
const FALLBACK_BASE_URL = 'https://gatewayglobal.scribbleandconnect.com/api/v1';
const FALLBACK_URL = 'https://gatewayglobal.scribbleandconnect.com';

// Get env values with fallback
const getEnvValues = () => {
  let baseUrl = FALLBACK_BASE_URL;
  let url = FALLBACK_URL;
  
  try {
    // Try to dynamically require @env to avoid crash if it fails
    const env = require('@env');
    if (env.BASE_URL) {
      // Strip any quotes from the URL
      baseUrl = env.BASE_URL.replace(/^['"]|['"]$/g, '');
    }
    if (env.URL) {
      // Strip any quotes from the URL
      url = env.URL.replace(/^['"]|['"]$/g, '');
    }
    console.log('Loaded env config:', { baseUrl, url });
  } catch (error) {
    console.warn('Failed to load @env, using fallback URLs');
  }
  
  return { baseUrl, url };
};

const envValues = getEnvValues();

/**
 * The App configs imported from .env files with fallbacks
 */
export const Appconfig = {
  BASE_URL: envValues.baseUrl,
  URL: envValues.url,
};
