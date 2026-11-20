import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CrisisAlert from '@/models/CrisisAlert';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
    // 1. Authorize: Psychologist only
    const { auth, error } = requireAuth(req, ['psychologist']);
    if (error) return error;

    try {
        const body = await req.json();
        const { alertId, resolutionNote } = body;

        if (!alertId) {
            return NextResponse.json({ error: 'alertId is required.' }, { status: 400 });
        }

        if (!resolutionNote || typeof resolutionNote !== 'string' || resolutionNote.trim().length < 3) {
            return NextResponse.json({ error: 'A resolution note describing clinical follow-up is required.' }, { status: 400 });
        }

        await dbConnect();

        // 2. Find alert and confirm same institute tenancy
        const alert = await CrisisAlert.findById(alertId);
        if (!alert) {
            return NextResponse.json({ error: 'Crisis alert not found.' }, { status: 404 });
        }

        if (alert.instituteId.toString() !== auth.instituteId.toString()) {
            return NextResponse.json({ error: 'Access denied: Alert belongs to another institution.' }, { status: 403 });
        }

        // 3. Mark resolved with required note
        alert.status = 'resolved';
        alert.resolvedAt = new Date();
        alert.resolutionNote = resolutionNote.trim();
        await alert.save();

        // 4. Audit log
        logAudit(auth, 'CRISIS_RESOLVE', { targetType: 'CrisisAlert', targetId: alertId }, req);

        return NextResponse.json({
            alert,
            message: 'Crisis alert successfully marked as resolved.'
        }, { status: 200 });

    } catch (err) {
        console.error('Crisis Resolve Error:', err);
        return NextResponse.json({ error: 'Failed to resolve crisis alert.' }, { status: 500 });
    }
}
