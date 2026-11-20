import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();
    try {
        const user = await User.findById(auth.userId).select('consent demographics consentCompleted').lean();
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }
        return NextResponse.json({
            consent: user.consent || {},
            demographics: user.demographics || {},
            consentCompleted: Boolean(user.consentCompleted)
        }, { status: 200 });
    } catch (err) {
        console.error('Fetch consent error:', err);
        return NextResponse.json({ error: 'Server error fetching consent' }, { status: 500 });
    }
}

export async function POST(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    try {
        const body = await req.json();
        const { consent, demographics, consentCompleted } = body;

        await dbConnect();
        const user = await User.findById(auth.userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const changes = {};

        // Update consent toggles
        if (consent && typeof consent === 'object') {
            if (consent.shareWithCounselor !== undefined && consent.shareWithCounselor !== user.consent?.shareWithCounselor) {
                changes.shareWithCounselor = { from: user.consent?.shareWithCounselor, to: Boolean(consent.shareWithCounselor) };
                user.consent.shareWithCounselor = Boolean(consent.shareWithCounselor);
            }
            if (consent.shareAnonymisedStats !== undefined && consent.shareAnonymisedStats !== user.consent?.shareAnonymisedStats) {
                changes.shareAnonymisedStats = { from: user.consent?.shareAnonymisedStats, to: Boolean(consent.shareAnonymisedStats) };
                user.consent.shareAnonymisedStats = Boolean(consent.shareAnonymisedStats);
            }
            if (consent.shareCareSummary !== undefined && consent.shareCareSummary !== user.consent?.shareCareSummary) {
                changes.shareCareSummary = { from: user.consent?.shareCareSummary, to: Boolean(consent.shareCareSummary) };
                user.consent.shareCareSummary = Boolean(consent.shareCareSummary);
            }
            user.consent.updatedAt = new Date();
        }

        // Update optional demographics
        if (demographics && typeof demographics === 'object') {
            if (!user.demographics) user.demographics = {};
            if (demographics.ageBand !== undefined) user.demographics.ageBand = String(demographics.ageBand);
            if (demographics.gender !== undefined) user.demographics.gender = String(demographics.gender);
            if (demographics.nationality !== undefined) user.demographics.nationality = String(demographics.nationality);
            if (demographics.language !== undefined) user.demographics.language = String(demographics.language);
            changes.demographicsUpdated = true;
        }

        if (consentCompleted !== undefined) {
            user.consentCompleted = Boolean(consentCompleted);
        } else {
            user.consentCompleted = true;
        }

        // Append to consent history
        if (!user.consent.history) user.consent.history = [];
        user.consent.history.push({
            at: new Date(),
            changes
        });

        await user.save();

        // Audit log the consent update
        logAudit(auth, 'UPDATE_CONSENT', { targetType: 'User', targetId: auth.userId }, req);

        return NextResponse.json({
            message: 'Consent and privacy preferences updated successfully.',
            consent: user.consent,
            demographics: user.demographics,
            consentCompleted: user.consentCompleted
        }, { status: 200 });

    } catch (err) {
        console.error('Update consent error:', err);
        return NextResponse.json({ error: 'Failed to record consent updates' }, { status: 500 });
    }
}
