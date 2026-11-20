import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server.js';

const COOKIE_NAME = 'sukrit_token';
const TOKEN_EXPIRY = '8h';
const MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours in seconds

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error('JWT_SECRET environment variable is missing or shorter than 32 characters');
    }
    return secret;
}

/**
 * Sign a JWT token containing userId, role, and instituteId.
 */
export function signToken({ userId, role, instituteId }) {
    const secret = getJwtSecret();
    return jwt.sign(
        {
            userId: String(userId),
            role: String(role),
            instituteId: String(instituteId)
        },
        secret,
        { expiresIn: TOKEN_EXPIRY }
    );
}

/**
 * Set the auth token as an HTTP-only cookie on a NextResponse object.
 */
export function setAuthCookie(response, token) {
    const isProduction = process.env.NODE_ENV === 'production';
    response.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/',
        maxAge: MAX_AGE_SECONDS
    });
    return response;
}

/**
 * Clear the auth cookie on logout.
 */
export function clearAuthCookie(response) {
    response.cookies.set({
        name: COOKIE_NAME,
        value: '',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 0
    });
    return response;
}

/**
 * Extract and verify auth token from request cookies.
 * Returns { userId, role, instituteId } or null.
 */
export function getAuth(request) {
    try {
        let token = null;

        // 1. NextRequest cookie map
        if (request && request.cookies && typeof request.cookies.get === 'function') {
            const cookie = request.cookies.get(COOKIE_NAME);
            token = cookie ? cookie.value : null;
        }

        // 2. Fallback to raw Cookie header
        if (!token && request && request.headers) {
            const cookieHeader = typeof request.headers.get === 'function'
                ? request.headers.get('cookie')
                : (request.headers.cookie || '');
            if (cookieHeader) {
                const match = cookieHeader
                    .split(';')
                    .map(c => c.trim())
                    .find(c => c.startsWith(`${COOKIE_NAME}=`));
                if (match) {
                    token = match.substring(COOKIE_NAME.length + 1);
                }
            }
        }

        if (!token) return null;

        const secret = getJwtSecret();
        const decoded = jwt.verify(token, secret);
        return {
            userId: decoded.userId,
            role: decoded.role,
            instituteId: decoded.instituteId
        };
    } catch {
        return null;
    }
}

/**
 * Enforce authentication and optional role restrictions.
 * Pattern:
 * const { auth, error } = requireAuth(request, ['psychologist']);
 * if (error) return error;
 */
export function requireAuth(request, allowedRoles = null) {
    const auth = getAuth(request);

    if (!auth) {
        return {
            auth: null,
            error: NextResponse.json(
                { message: 'Authentication required. Please sign in.' },
                { status: 401 }
            )
        };
    }

    if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
        if (!allowedRoles.includes(auth.role)) {
            return {
                auth: null,
                error: NextResponse.json(
                    { message: 'Forbidden: Insufficient permissions for this resource.' },
                    { status: 403 }
                )
            };
        }
    }

    return { auth, error: null };
}
