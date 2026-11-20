import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Referral from '@/models/Referral';
import User from '@/models/User';
import CrisisAlert from '@/models/CrisisAlert';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['psychologist']);
    if (error) return error;

    await dbConnect();

    try {
        const referrals = await Referral.find({ instituteId: auth.instituteId })
            .populate('userId', 'name usn email consent')
            .sort({ createdAt: -1 })
            .lean();

        // Get open crisis alerts in this institute to apply crisis identity exception
        const activeAlerts = await CrisisAlert.find({
            instituteId: auth.instituteId,
            status: { $in: ['open', 'acknowledged'] }
        }).select('userId').lean();
        const activeCrisisUserIds = new Set(activeAlerts.map(a => a.userId.toString()));

        const now = Date.now();
        const enriched = referrals.map(r => {
            const userObj = r.userId;
            const targetUserIdStr = (userObj?._id || r.userId)?.toString();
            const hasConsent = Boolean(userObj?.consent?.shareWithCounselor || r.sharedConsentSnapshot);
            const hasCrisisException = targetUserIdStr && activeCrisisUserIds.has(targetUserIdStr);

            let displayName = `Student #${targetUserIdStr ? targetUserIdStr.slice(-4).toUpperCase() : 'UNKNOWN'}`;
            let displayIdentifier = 'Anonymized';
            let canViewIdentity = false;

            if (hasConsent || hasCrisisException) {
                displayName = userObj?.name || 'Enrolled Student';
                displayIdentifier = userObj?.usn || userObj?.email || 'ID Verified';
                canViewIdentity = true;
            }

            const isTerminal = ['followup_done', 'declined', 'cancelled'].includes(r.status);
            const isOverdue = !isTerminal && r.dueAt && now > new Date(r.dueAt).getTime();

            return {
                ...r,
                displayName,
                displayIdentifier,
                canViewIdentity,
                isOverdue
            };
        });

        // Sort by overdue first, then by dueAt ascending
        enriched.sort((a, b) => {
            if (a.isOverdue && !b.isOverdue) return -1;
            if (!a.isOverdue && b.isOverdue) return 1;
            if (a.dueAt && b.dueAt) return new Date(a.dueAt) - new Date(b.dueAt);
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        return NextResponse.json({ referrals: enriched }, { status: 200 });

    } catch (err) {
        console.error('Fetch referral queue error:', err);
        return NextResponse.json({ error: 'Failed to retrieve referral queue.' }, { status: 500 });
    }
}
