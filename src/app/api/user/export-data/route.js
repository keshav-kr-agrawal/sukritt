import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import Referral from '@/models/Referral';
import Session from '@/models/Session';
import CrisisAlert from '@/models/CrisisAlert';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();

    try {
        const user = await User.findById(auth.userId).select('-password').lean();
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const assessments = await Assessment.find({ userId: auth.userId })
            .sort({ createdAt: 1 })
            .lean();

        const referrals = await Referral.find({ userId: auth.userId })
            .sort({ createdAt: -1 })
            .lean();

        const sessions = await Session.find({ starterId: auth.userId })
            .select('-__v')
            .lean();

        const crisisAlerts = await CrisisAlert.find({ userId: auth.userId })
            .select('source status alertedAt acknowledgedAt resolvedAt escalationLevel')
            .lean();

        const exportPayload = {
            exportMetadata: {
                exportedAt: new Date().toISOString(),
                platform: 'Sukrit Wellbeing Platform',
                complianceStandard: 'Abu Dhabi DoH Data Subject Export'
            },
            userProfile: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                usn: user.usn,
                loginId: user.loginId,
                demographics: user.demographics,
                consent: user.consent
            },
            clinicalAssessments: assessments,
            careReferrals: referrals,
            supportSessions: sessions,
            safetyAlerts: crisisAlerts
        };

        logAudit(auth, 'EXPORT_PERSONAL_DATA', { targetType: 'User', targetId: auth.userId }, req);

        return new NextResponse(JSON.stringify(exportPayload, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename="sukrit-user-data-export-${auth.userId}.json"`
            }
        });

    } catch (err) {
        console.error('Export data error:', err);
        return NextResponse.json({ error: 'Failed to generate personal data export.' }, { status: 500 });
    }
}
