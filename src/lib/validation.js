// src/lib/validation.js
import mongoose from 'mongoose';
import crypto from 'crypto';

/**
 * Validate that an ID is a valid MongoDB ObjectId.
 */
export function isValidObjectId(id) {
    if (!id || typeof id !== 'string' && !(id instanceof mongoose.Types.ObjectId)) {
        return false;
    }
    return mongoose.isValidObjectId(id);
}

/**
 * Sanitize and validate that an input is a non-empty string.
 * Prevents NoSQL injection where objects (e.g., { $ne: null }) are supplied.
 */
export function sanitizeString(val, maxLength = 255) {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    if (!trimmed) return null;
    return trimmed.slice(0, maxLength);
}

/**
 * Enforce password complexity:
 * - At least 8 characters
 * - At least one letter
 * - At least one number
 */
export function validatePassword(password) {
    if (typeof password !== 'string') return false;
    if (password.length < 8) return false;
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasLetter && hasNumber;
}

/**
 * Generate a random 8-character access code per student.
 * Uses an unambiguous alphabet without lookalike characters (no 0, O, 1, l, I).
 */
const UNAMBIGUOUS_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export function generateStudentAccessCode(length = 8) {
    const bytes = crypto.randomBytes(length);
    let code = '';
    for (let i = 0; i < length; i++) {
        code += UNAMBIGUOUS_CHARS[bytes[i] % UNAMBIGUOUS_CHARS.length];
    }
    return code;
}

/**
 * Generate a secure temporary password for staff.
 */
export function generateStaffPassword(length = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    const bytes = crypto.randomBytes(length);
    let pass = '';
    for (let i = 0; i < length; i++) {
        pass += chars[bytes[i] % chars.length];
    }
    // Ensure at least one letter and one number
    if (!/[a-zA-Z]/.test(pass)) pass += 'A';
    if (!/[0-9]/.test(pass)) pass += '9';
    return pass;
}

/**
 * Validate chat message content (must be string, 1 to 2000 chars).
 */
export function validateMessageContent(content) {
    if (typeof content !== 'string') return null;
    const trimmed = content.trim();
    if (!trimmed) return null;
    if (trimmed.length > 2000) return null;
    return trimmed;
}
