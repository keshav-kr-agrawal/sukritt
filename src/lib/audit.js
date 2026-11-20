// src/lib/audit.js
import dbConnect from '@/lib/db';
import AuditLog from '@/models/AuditLog';
import { getClientIp } from '@/lib/rateLimit';

/**
 * Asynchronously log a sensitive action (fire-and-forget, never throws or blocks caller).
 * @param {object} auth { userId, role, instituteId }
 * @param {string} action Action performed (e.g. 'VIEW_RISK_PROFILE', 'RESET_ACCESS_CODE', 'DELETE_STUDENT')
 * @param {object} target { targetType, targetId }
 * @param {Request} request Optional NextRequest/Request to extract IP
 */
export function logAudit(auth, action, target = {}, request = null) {
    if (!auth || !auth.userId || !auth.instituteId) return;

    // Fire-and-forget promise
    (async () => {
        try {
            await dbConnect();
            const ip = request ? getClientIp(request) : null;
            await AuditLog.create({
                actorId: String(auth.userId),
                actorRole: String(auth.role),
                instituteId: auth.instituteId,
                action: String(action),
                targetType: target.targetType ? String(target.targetType) : null,
                targetId: target.targetId ? String(target.targetId) : null,
                ip: ip
            });
        } catch (err) {
            console.error('Audit log error (non-blocking):', err.message);
        }
    })();
}
