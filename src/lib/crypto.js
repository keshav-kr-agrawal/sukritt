// src/lib/crypto.js
/**
 * Server-side encryption at rest for chat messages using AES-256-GCM.
 * NOTE: This is server-side field-level encryption at rest, not end-to-end (E2E) encryption.
 * The server encrypts message content before persisting to MongoDB and decrypts it
 * upon authorized retrieval.
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 12 bytes standard recommended for GCM
const TAG_LENGTH = 16; // 16 bytes standard GCM auth tag
const PREFIX = 'v1:';

function getEncryptionKey() {
    const hexKey = process.env.CHAT_ENC_KEY;
    if (!hexKey || hexKey.length !== 64) {
        throw new Error('CHAT_ENC_KEY must be defined in the environment as a 64-character hex string (32 bytes)');
    }
    return Buffer.from(hexKey, 'hex');
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns formatted string: "v1:" + base64(iv | tag | ciphertext)
 */
export function encrypt(plaintext) {
    if (typeof plaintext !== 'string') {
        plaintext = String(plaintext || '');
    }

    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const ciphertext = Buffer.concat([
        cipher.update(plaintext, 'utf8'),
        cipher.final()
    ]);

    const tag = cipher.getAuthTag();

    const packed = Buffer.concat([iv, tag, ciphertext]);
    return PREFIX + packed.toString('base64');
}

/**
 * Decrypt a value previously encrypted with encrypt().
 * If the value does not begin with "v1:", returns the value as-is (legacy compatibility).
 */
export function decrypt(value) {
    if (typeof value !== 'string') return value;
    if (!value.startsWith(PREFIX)) return value; // Legacy unencrypted message

    try {
        const key = getEncryptionKey();
        const packed = Buffer.from(value.slice(PREFIX.length), 'base64');

        if (packed.length < IV_LENGTH + TAG_LENGTH) {
            return value; // Malformed, return as fallback
        }

        const iv = packed.subarray(0, IV_LENGTH);
        const tag = packed.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
        const ciphertext = packed.subarray(IV_LENGTH + TAG_LENGTH);

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);

        const decrypted = Buffer.concat([
            decipher.update(ciphertext),
            decipher.final()
        ]);

        return decrypted.toString('utf8');
    } catch (err) {
        console.error('Decryption error:', err.message);
        return value; // Fallback to raw value on decryption failure
    }
}
