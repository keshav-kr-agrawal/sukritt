import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import Referral from '@/models/Referral';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    await dbConnect();

    try {
        const user = await User.findById(auth.userId).lean();
        if (!user) {
            return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }

        // Enforce consent gating
        if (!user.consent?.shareCareSummary) {
            return NextResponse.json({
                error: 'Consent to generate integrated care summary has not been granted. You can enable this at any time in your Privacy & Consent settings.',
                consentRequired: true
            }, { status: 403 });
        }

        // Fetch last 4 assessments across instruments
        const recentAssessments = await Assessment.find({ userId: auth.userId })
            .sort({ createdAt: -1 })
            .limit(12)
            .lean();

        // Sort chronologically ascending for sparklines
        const chronological = recentAssessments.reverse();

        // Fetch active referrals
        const activeReferrals = await Referral.find({ userId: auth.userId })
            .sort({ createdAt: -1 })
            .lean();

        // Audit log generation for coordinated care tracking
        logAudit(auth, 'GENERATE_CARE_SUMMARY', { targetType: 'User', targetId: auth.userId }, req);

        return NextResponse.json({
            displayName: user.careSummaryNotes?.displayName || user.name,
            role: user.role,
            instituteId: user.instituteId,
            date: new Date().toISOString(),
            assessments: chronological,
            activeReferrals,
            selfReportedNotes: user.careSummaryNotes || {
                displayName: user.name,
                sleepNotes: '',
                painNotes: '',
                chronicConditions: '',
                medications: ''
            },
            disclaimer: 'Screening results, not a diagnosis. Prepared by the user from the Sukrit app for their clinician.'
        }, { status: 200 });

    } catch (err) {
        console.error('Care summary fetch error:', err);
        return NextResponse.json({ error: 'Failed to load care summary.' }, { status: 500 });
    }
}

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json().catch(() => ({}));
        const { displayName, sleepNotes, painNotes, chronicConditions, medications } = body;

        const updatedUser = await User.findByIdAndUpdate(
            auth.userId,
            {
                $set: {
                    'careSummaryNotes.displayName': typeof displayName === 'string' ? displayName.slice(0, 80) : '',
                    'careSummaryNotes.sleepNotes': typeof sleepNotes === 'string' ? sleepNotes.slice(0, 500) : '',
                    'careSummaryNotes.painNotes': typeof painNotes === 'string' ? painNotes.slice(0, 500) : '',
                    'careSummaryNotes.chronicConditions': typeof chronicConditions === 'string' ? chronicConditions.slice(0, 500) : '',
                    'careSummaryNotes.medications': typeof medications === 'string' ? medications.slice(0, 500) : '',
                    'careSummaryNotes.updatedAt': new Date()
                }
            },
            { new: true }
        ).lean();

        logAudit(auth, 'UPDATE_CARE_SUMMARY_NOTES', { targetType: 'User', targetId: auth.userId }, req);

        return NextResponse.json({
            message: 'Care summary notes updated successfully.',
            selfReportedNotes: updatedUser.careSummaryNotes
        }, { status: 200 });

    } catch (err) {
        console.error('Care summary save error:', err);
        return NextResponse.json({ error: 'Failed to update care summary notes.' }, { status: 500 });
    }
}
