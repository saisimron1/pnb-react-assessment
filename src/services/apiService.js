import { userManager } from './authService';

const STAGE_API_BASE = '/api-proxy';
const STAGE_AUTH_API_BASE = '/auth-proxy';
const ENCR_BASE = '/encr-proxy';
const ENCR_KEY = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
const PASS_KEY = 'QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA';


// ─── Low-level fetch wrapper ──────────────────────────────────────────────────
const createInstance = (baseURL) => {
  const request = async (url, method, body, extraHeaders = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
    const options = {
      method,
      headers: { 'Content-Type': 'application/json', ...extraHeaders },
    };
    if (body !== undefined) options.body = JSON.stringify(body);
    const response = await fetch(fullUrl, options);
    const data = await response.json().catch(() => null);
    return { data, status: response.status, ok: response.ok };
  };
  return {
    get: (url, cfg = {}) => request(url, 'GET', undefined, cfg.headers),
    post: (url, body, cfg = {}) => request(url, 'POST', body, cfg.headers),
  };
};

// ─── Encryption helpers (using /encr-proxy) ───────────────────────────────────
async function encryptData(data) {
  try {
    const res = await fetch(`${ENCR_BASE}/encr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Key': ENCR_KEY },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => null);
    const ciphertext = json?.RequestData || json?.ResponseData || json;
    if (typeof ciphertext !== 'string') {
      console.warn('[apiService] Encryption returned non-string:', json);
    }
    return ciphertext;
  } catch (err) {
    console.error('[apiService] Encryption failed:', err);
    throw err;
  }
}

async function decryptData(encrypted) {
  try {
    const res = await fetch(`${ENCR_BASE}/decr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Key': ENCR_KEY },
      body: JSON.stringify({ req: encrypted }),
    });
    return await res.json();
  } catch (err) {
    console.error('[apiService] Decryption failed:', err);
    throw err;
  }
}

// ─── Auth token helper ────────────────────────────────────────────────────────
// Reads the access token directly from the storage used by react-oidc-context
function getAuthToken() {
  // react-oidc-context stores the user under this key in sessionStorage
  // Key format: oidc.user:{authority}:{client_id}
  const OIDC_KEY = 'oidc.user:https://pnb-auth-stage.isupay.in/application/o/pnb/:SaDG8kozoNOUC07Uv46et8';

  // Try sessionStorage first (react-oidc-context default)
  for (const storage of [sessionStorage, localStorage]) {
    try {
      // Try the known key first
      const raw = storage.getItem(OIDC_KEY);
      if (raw) {
        const user = JSON.parse(raw);
        if (user?.access_token) {
          console.debug('[apiService] Token found, present:', true);
          return user.access_token;
        }
      }
      // Fallback: scan all keys for any oidc.user entry
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key && key.startsWith('oidc.user:')) {
          const userData = JSON.parse(storage.getItem(key));
          if (userData?.access_token) {
            console.debug('[apiService] Token found via scan, present:', true);
            return userData.access_token;
          }
        }
      }
    } catch (e) { /* continue */ }
  }

  console.warn('[apiService] No OIDC token found in storage!');
  return '';
}

// ─── API instances with auto-injected headers ─────────────────────────────────
const makeAuthedRequest = async (baseURL, url, method, body) => {
  const token = await getAuthToken();
  const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'pass_key': PASS_KEY,
    },
  };
  if (body !== undefined) options.body = JSON.stringify(body);
  const response = await fetch(fullUrl, options);
  const data = await response.json().catch(() => null);

  // Auto-decrypt if response contains encrypted data (mirrors reference interceptor)
  const encData = data?.data || data?.Data || data?.ResponseData;
  if (typeof encData === 'string' && encData.length > 20) {
    try {
      const decrypted = await decryptData(encData);
      console.debug('[apiService] Auto-decrypted response:', decrypted);
      return { data: decrypted, status: response.status, ok: response.ok };
    } catch (err) {
      console.error('[apiService] Auto-decryption failed:', err);
    }
  }

  return { data, status: response.status, ok: response.ok };
};

const apiStage = {
  get: (url) => makeAuthedRequest(STAGE_API_BASE, url, 'GET', undefined),
  post: (url, body) => makeAuthedRequest(STAGE_API_BASE, url, 'POST', body),
};

const apiAuth = {
  get: (url) => makeAuthedRequest(STAGE_AUTH_API_BASE, url, 'GET', undefined),
  post: (url, body) => makeAuthedRequest(STAGE_AUTH_API_BASE, url, 'POST', body),
};

// ─── Exported API Service ─────────────────────────────────────────────────────
export const apiService = {
  // ─── SDUI APIs ─────────────────────────────────────────────────────────────
  fetchSDUI: (user_name) =>
    apiStage.post('/pnb/sdui/fetch', { user_name }),

  fetchSelectiveSDUI: (screen, user_name) =>
    apiStage.post('/pnb/sdui/fetch_selective', { user_name, required_screen: screen }),

  // ─── User & Device APIs ────────────────────────────────────────────────────
  // Reference: only sends user_name. adminName/bankCode/role come from the Bearer token.
  fetchUserById: async (params = {}) => {
    const user = await userManager.getUser();
    const current_user_name = params.user_name || user?.profile?.preferred_username;
    if (!current_user_name) throw new Error('User identity is missing');

    console.log('[apiService] fetchUserById for:', current_user_name);
    const encrypted = await encryptData({ ...params, user_name: current_user_name });
    return apiAuth.post('/pnb/fetch/fetchById', { RequestData: encrypted });
  },

  // ─── QR API ────────────────────────────────────────────────────────────────
  fetchQRCodeBase64: async (qrString) => {
    console.log('[apiService] fetchQRCodeBase64 for:', qrString);
    const user = await userManager.getUser();
    const user_name = user?.profile?.preferred_username;
    if (!user_name) throw new Error('User identity is missing');
    const encrypted = await encryptData({ qrString, qr_string: qrString, user_name });
    return apiAuth.post('/pnb/merchant/qr_convert_to_base64', { RequestData: encrypted });
  },

  getDeviceStatus: (deviceSno) =>
    apiStage.get(`/pnb/TMS/soundbox/getDeviceStatus?deviceSno=${String(deviceSno).padStart(14, '0')}`),

  // ─── Reports APIs ──────────────────────────────────────────────────────────
  submitReportQuery: (data) =>
    apiStage.post('/pnb/sb/reports/querysubmit_user', data),

  getReportStatus: (queryId) =>
    apiStage.get(`/pnb/sb/reports/get_report_status/${queryId}`),

  // ─── Soundbox / Language APIs ──────────────────────────────────────────────
  fetchLanguages: () =>
    apiAuth.get('/pnb/isu_soundbox/lang/fetch_language'),

  getCurrentLanguage: (tid) =>
    apiAuth.get(`/pnb/isu_soundbox/user_api/current_language/${tid}`),

  updateLanguage: async (data) => {
    const encrypted = await encryptData(data);
    return apiAuth.post('/pnb/isu_soundbox/lang/update_language', { RequestData: encrypted });
  },

  // ─── QR APIs ───────────────────────────────────────────────────────────────
  generateQRBase64: async (qr_string) => {
    const user = await userManager.getUser();
    const user_name = user?.profile?.preferred_username;
    if (!user_name) throw new Error('User identity is missing');
    const encrypted = await encryptData({ qr_string, qrString: qr_string, user_name });
    return apiAuth.post('/pnb/merchant/qr_convert_to_base64', { RequestData: encrypted });
  },

  // ─── Help & Support APIs ───────────────────────────────────────────────────
  createTicket: async (data) => {
    const encrypted = await encryptData(data);
    return apiAuth.post('/pnb/helpandsupport/createTicket', { RequestData: encrypted });
  },

  viewAllTickets: async (user_name) => {
    const encrypted = await encryptData({ user_name });
    return apiAuth.post('/pnb/helpandsupport/viewAllTickets', { RequestData: encrypted });
  },

  viewTicketById: async (ticket_id) => {
    const encrypted = await encryptData({ ticket_id });
    return apiAuth.post('/pnb/helpandsupport/viewTicket', { RequestData: encrypted });
  },

  uploadFile: (formData) =>
    apiAuth.post('/pnb/helpandsupport/uploadfile', formData),

  deleteFile: (file_id) =>
    apiAuth.post('/pnb/helpandsupport/deletefile', { file_id }),

  rateUs: (data) =>
    apiAuth.post('/pnb/helpandsupport/rateUs', data),

  createComment: async (data) => {
    const encrypted = await encryptData(data);
    return apiAuth.post('/pnb/helpandsupport/createComment', { RequestData: encrypted });
  },

  showComment: async (ticket_id) => {
    const encrypted = await encryptData({ ticket_id });
    return apiAuth.post('/pnb/helpandsupport/showComment', { RequestData: encrypted });
  },

  closeStatus: async (ticket_id) => {
    const encrypted = await encryptData({ ticket_id });
    return apiAuth.post('/pnb/helpandsupport/closeStatus', { RequestData: encrypted });
  },

  reOpenStatus: async (ticket_id) => {
    const encrypted = await encryptData({ ticket_id });
    return apiAuth.post('/pnb/helpandsupport/reopenStatus', { RequestData: encrypted });
  },

  filterTickets: (filters) =>
    apiAuth.post('/pnb/helpandsupport/filterTickets', filters),

  downloadAllTickets: () =>
    apiAuth.post('/pnb/helpandsupport/download', {}),

  downloadTicketById: (ticket_id) =>
    apiAuth.post('/pnb/helpandsupport/downloadByID', { ticket_id }),
};
