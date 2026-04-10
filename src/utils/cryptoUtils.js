/**
 * Utilities for secure data encryption and decryption
 */

const ENCRYPTION_KEY = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
const ENCRYPTION_BASE = 'http://encr-decr.iserveu.online';

/**
 * Encrypts a data object using the secure microservice
 */
export const encryptData = async (data) => {
  try {
    const response = await fetch('/enc-proxy/encr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'key': ENCRYPTION_KEY },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Encryption failed');
    const result = await response.json().catch(() => null);
    const ciphertext = result?.ResponseData || result?.data || (await response.text());
    return ciphertext?.trim();
  } catch (err) {
    console.error('[cryptoUtils] Encrypt fail:', err);
    throw err;
  }
};

/**
 * Decrypts a ciphertext string using the secure microservice
 */
export const decryptData = async (ciphertext) => {
  try {
    const response = await fetch('/enc-proxy/decr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'key': ENCRYPTION_KEY },
      body: JSON.stringify({ req: ciphertext.trim() }),
    });

    if (!response.ok) throw new Error('Decryption failed');
    return await response.json();
  } catch (err) {
    console.error('[cryptoUtils] Decrypt fail:', err);
    throw err;
  }
};
