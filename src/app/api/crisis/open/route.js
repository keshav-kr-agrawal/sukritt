import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CrisisAlert from '@/models/CrisisAlert';
import User from '@/models/User'; // Ensure User model is registered for populate

export const dynamic = 'force-dynamic';

const OVERDUE_THRESHOLD_MS = 15 * 60 * 1000; // 15 minutes

export async function GET(req) {
    // 1. Authorize: Psychologist only
    const { auth, error } = requireAuth(req, ['psychologist']);
    if (error) return error;

    try {
        await dbConnect();

        // 2. Query open and acknowledged crisis alerts for this counselor's institute
        const alerts = await CrisisAlert.find({
            instituteId: auth.instituteId,
            status: { $in: ['open', 'acknowledged'] }
        })
            .populate('userId', 'name usn email role')
            .populate('acknowledgedBy', 'name email')
            .sort({ alertedAt: -1 })
            .lean();

        // 3. Check for overdue escalation (open > 15 minutes without resolution)
        const now = Date.now();
        const escalatedAlerts = await Promise.all(
            alerts.map(async (alert) => {
                const elapsedMs = now - new Date(alert.alertedAt).getTime();
                const isOverdue = alert.status === 'open' && elapsedMs > OVERDUE_THRESHOLD_MS;

                if (isOverdue && alert.escalationLevel !== 1) {
                    await CrisisAlert.findByIdAndUpdate(alert._id, { escalationLevel: 1 });
                    alert.escalationLevel = 1;
                }

                return {
                    ...alert,
                    elapsedMinutes: Math.floor(elapsedMs / (60 * 1000)),
                    isOverdue
                };
            })
        );

        return NextResponse.json({ alerts: escalatedAlerts }, { status: 200 });

    } catch (err) {
        console.error('Crisis Open Alerts Error:', err);
        return NextResponse.json({ error: 'Failed to retrieve urgent crisis alerts.' }, { status: 500 });
    }
}
