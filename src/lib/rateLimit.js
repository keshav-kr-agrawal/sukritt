// src/lib/rateLimit.js
/**
 * Simple in-memory rate limiter for serverless single-process prototype.
 * NOTE: In a scalable multi-node production deployment, this would use Redis
 * (e.g., Upstash Redis with a sliding window algorithm).
 */

import { NextResponse } from 'next/server';

const memoryStore = new Map();

// Periodic cleanup of stale entries every 5 minutes
if (typeof setInterval !== 'undefined') {
    setInterval(() => {
        const now = Date.now();
        for (const [key, record] of memoryStore.entries()) {
            if (record.resetTime < now) {
                memoryStore.delete(key);
            }
        }
    }, 5 * 60 * 1000).unref?.();
}

/**
 * Extract client IP from request headers.
 */
export function getClientIp(request) {
    if (!request || !request.headers) return '127.0.0.1';

    const get = (h) => (typeof request.headers.get === 'function' ? request.headers.get(h) : request.headers[h]);

    const xForwardedFor = get('x-forwarded-for');
    if (xForwardedFor) {
        return xForwardedFor.split(',')[0].trim();
    }
    const xRealIp = get('x-real-ip');
    if (xRealIp) {
        return xRealIp.trim();
    }
    return '127.0.0.1';
}

/**
 * Check rate limit for a given key.
 * @param {string} key Identifier (e.g. `login:192.168.1.1` or `aichat:user123`)
 * @param {number} maxRequests Maximum allowed requests in window
 * @param {number} windowMs Duration in milliseconds
 * @returns {{ allowed: boolean, remaining: number, resetTime: number }}
 */
export function checkRateLimit(key, maxRequests, windowMs) {
    const now = Date.now();
    const existing = memoryStore.get(key);

    if (!existing || existing.resetTime < now) {
        const record = { count: 1, resetTime: now + windowMs };
        memoryStore.set(key, record);
        return { allowed: true, remaining: maxRequests - 1, resetTime: record.resetTime };
    }

    if (existing.count >= maxRequests) {
        return { allowed: false, remaining: 0, resetTime: existing.resetTime };
    }

    existing.count++;
    return { allowed: true, remaining: maxRequests - existing.count, resetTime: existing.resetTime };
}

/**
 * Standard rate limiter for login routes (10 attempts per 15 minutes).
 */
export function limitLoginAttempts(request) {
    const ip = getClientIp(request);
    const key = `login:${ip}`;
    const { allowed, resetTime } = checkRateLimit(key, 10, 15 * 60 * 1000);

    if (!allowed) {
        const retryAfterSeconds = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000));
        return NextResponse.json(
            { message: `Too many login attempts. Please try again in ${Math.ceil(retryAfterSeconds / 60)} minutes.` },
            { 
                status: 429,
                headers: { 'Retry-After': String(retryAfterSeconds) }
            }
        );
    }
    return null;
}

/**
 * Standard rate limiter for AI Chat (20 requests per 5 minutes per user/IP).
 */
export function limitAiChat(request, userId = null) {
    const identifier = userId || getClientIp(request);
    const key = `aichat:${identifier}`;
    const { allowed, resetTime } = checkRateLimit(key, 20, 5 * 60 * 1000);

    if (!allowed) {
        const retryAfterSeconds = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000));
        return NextResponse.json(
            { error: `Rate limit reached. Please wait ${Math.ceil(retryAfterSeconds / 60)} minute(s) before sending more messages.` },
            { 
                status: 429,
                headers: { 'Retry-After': String(retryAfterSeconds) }
            }
        );
    }
    return null;
}
