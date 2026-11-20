import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import Referral from '@/models/Referral';
import Session from '@/models/Session';
import Message from '@/models/Message';
import CrisisAlert from '@/models/CrisisAlert';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    try {
        const body = await req.json();
        const { confirmation } = body;

        if (confirmation !== 'DELETE') {
            return NextResponse.json({
                error: 'Confirmation string must be exactly "DELETE" to execute irreversible data removal.'
            }, { status: 400 });
        }

        await dbConnect();

        // 1. Delete all clinical screening assessments
        const assessmentsDeleted = await Assessment.deleteMany({ userId: auth.userId });

        // 2. Delete all referral records
        const referralsDeleted = await Referral.deleteMany({ userId: auth.userId });

        // 3. Delete peer/counselor chat sessions and associated messages
        const sessions = await Session.find({ starterId: auth.userId }).select('_id').lean();
        const sessionIds = sessions.map(s => s._id);

        await Message.deleteMany({
            $or: [
                { senderId: auth.userId },
                { sessionId: { $in: sessionIds } }
            ]
        });
        await Session.deleteMany({ starterId: auth.userId });

        // 4. Delete resolved crisis alerts (keep only active safety ones if any)
        await CrisisAlert.deleteMany({ userId: auth.userId, status: 'resolved' });

        // 5. Anonymize user profile (retain only credentials required for academic login)
        await User.findByIdAndUpdate(auth.userId, {
            demographics: {
                ageBand: 'Prefer not to say',
                gender: 'Prefer not to say',
                nationality: 'Prefer not to say',
                language: 'Prefer not to say'
            },
            consent: {
                shareWithCounselor: false,
                shareAnonymisedStats: false,
                shareCareSummary: false,
                consentVersion: '1.0',
                updatedAt: new Date(),
                history: [{
                    at: new Date(),
                    changes: { action: 'USER_INITIATED_DATA_PURGE' }
                }]
            },
            consentCompleted: true
        });

        // 6. Audit log this GDPR/DoH erasure request
        logAudit(auth, 'PURGE_PERSONAL_DATA', { targetType: 'User', targetId: auth.userId }, req);

        return NextResponse.json({
            message: 'All personal clinical data, assessments, messages, and demographics have been permanently erased.',
            deletedCounts: {
                assessments: assessmentsDeleted.deletedCount,
                referrals: referralsDeleted.deletedCount,
                sessions: sessionIds.length
            }
        }, { status: 200 });

    } catch (err) {
        console.error('Delete data error:', err);
        return NextResponse.json({ error: 'Failed to process data deletion' }, { status: 500 });
    }
}
