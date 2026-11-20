import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Referral, { ALLOWED_TRANSITIONS, calculateDueAt } from '@/models/Referral';
import { logAudit } from '@/lib/audit';

const USER_ALLOWED_TARGETS = ['accepted', 'declined', 'cancelled'];
const COUNSELOR_ALLOWED_TARGETS = ['booked', 'attended', 'no_show', 'followup_done', 'cancelled'];

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher', 'psychologist']);
    if (error) return error;

    try {
        const body = await req.json();
        const { referralId, newStatus, note, outcomeNote } = body;

        if (!referralId || !newStatus) {
            return NextResponse.json({ error: 'referralId and newStatus are required.' }, { status: 400 });
        }

        await dbConnect();

        const referral = await Referral.findById(referralId);
        if (!referral) {
            return NextResponse.json({ error: 'Referral not found.' }, { status: 404 });
        }

        // Verify institute tenancy
        if (referral.instituteId.toString() !== auth.instituteId.toString()) {
            return NextResponse.json({ error: 'Access denied: Referral belongs to another institute.' }, { status: 403 });
        }

        const isOwner = referral.userId.toString() === auth.userId.toString();
        const isCounselor = auth.role === 'psychologist';

        // Check role permissions for target status
        if (!isCounselor && !isOwner) {
            return NextResponse.json({ error: 'Unauthorized to modify this referral.' }, { status: 403 });
        }

        if (isOwner && !isCounselor && !USER_ALLOWED_TARGETS.includes(newStatus)) {
            return NextResponse.json({
                error: `Users can only set status to: ${USER_ALLOWED_TARGETS.join(', ')}.`
            }, { status: 403 });
        }

        if (isCounselor && !COUNSELOR_ALLOWED_TARGETS.includes(newStatus)) {
            return NextResponse.json({
                error: `Counselors can only set clinical status to: ${COUNSELOR_ALLOWED_TARGETS.join(', ')}.`
            }, { status: 403 });
        }

        // Validate lifecycle transition graph
        const allowedTargets = ALLOWED_TRANSITIONS[referral.status] || [];
        if (!allowedTargets.includes(newStatus)) {
            return NextResponse.json({
                error: `Invalid transition from "${referral.status}" to "${newStatus}". Allowed transitions: ${allowedTargets.join(', ') || 'None (Terminal state)'}`
            }, { status: 400 });
        }

        const now = new Date();
        referral.status = newStatus;
        referral.dueAt = calculateDueAt(newStatus, now);

        if (outcomeNote) {
            referral.outcomeNote = outcomeNote;
        }

        if (isCounselor && !referral.assignedCounselorId) {
            referral.assignedCounselorId = auth.userId;
        }

        referral.history.push({
            status: newStatus,
            at: now,
            by: auth.userId,
            role: auth.role,
            note: note || `Status transitioned to ${newStatus}`
        });

        await referral.save();

        logAudit(auth, 'TRANSITION_REFERRAL', { targetType: 'Referral', targetId: referral._id }, req);

        return NextResponse.json({
            referral,
            message: `Referral successfully transitioned to ${newStatus}.`
        }, { status: 200 });

    } catch (err) {
        console.error('Transition referral error:', err);
        return NextResponse.json({ error: 'Internal server error processing referral transition.' }, { status: 500 });
    }
}
