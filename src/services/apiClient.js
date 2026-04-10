/**
 * Lightweight Axios-compatible API Client with Automatic Auth Injection
 */

const PASS_KEY = 'QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA';

/**
 * Automatically extracts the Bearer token from the OIDC session
 */
const getAuthToken = () => {
  try {
    // Dynamically find the PNB OIDC user entry in sessionStorage
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith('oidc.user:')) {
        const userData = JSON.parse(sessionStorage.getItem(key));
        return userData?.access_token;
      }
    }
  } catch (err) {
    console.warn('[apiClient] Error extracting token:', err);
  }
  return null;
};

const createInstance = (baseURL, baseHeaders = {}) => {
  const request = async (url, options = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
    
    // Nuclear Injection: Automatically append Security Headers
    const token = getAuthToken();
    const securityHeaders = {
      'Content-Type': 'application/json',
      'pass_key': PASS_KEY,
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };

    const mergedHeaders = {
      ...securityHeaders,
      ...baseHeaders,
      ...options.headers
    };

    try {
      console.log(`[apiClient] Outbound -> ${fullUrl}`);
      const response = await fetch(fullUrl, {
        ...options,
        headers: mergedHeaders,
      });

      const data = await response.json().catch(() => null);
      
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        ok: response.ok
      };
    } catch (err) {
      console.error(`[apiClient] Network Error at ${fullUrl}:`, err);
      throw err;
    }
  };

  return {
    get: (url, options = {}) => request(url, { ...options, method: 'GET' }),
    post: (url, data, options = {}) => request(url, { 
      ...options, 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
  };
};

export const apiStage = createInstance('/enc-proxy');
export const apiAuth = createInstance('/auth-proxy');
export const apiElastic = createInstance('https://api-dev-stage.iserveu.online');

export const userManager = {
  getUser: async () => {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith('oidc.user:')) {
        return JSON.parse(sessionStorage.getItem(key));
      }
    }
    return null;
  }
};
