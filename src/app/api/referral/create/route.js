import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Referral, { calculateDueAt } from '@/models/Referral';
import Assessment from '@/models/Assessment';
import User from '@/models/User';
import { SAMPLE_SERVICES } from '@/data/sampleServices';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher', 'psychologist']);
    if (error) return error;

    try {
        const body = await req.json();
        const { serviceId, tier, sharedConsent, studentId, note } = body;

        await dbConnect();

        // Determine target student/user
        let targetUserId = auth.userId;
        if (auth.role === 'psychologist') {
            if (!studentId) {
                return NextResponse.json({ error: 'studentId is required when counselor initiates referral.' }, { status: 400 });
            }
            targetUserId = studentId;
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return NextResponse.json({ error: 'Target user not found.' }, { status: 404 });
        }

        if (targetUser.instituteId?.toString() !== auth.instituteId?.toString()) {
            return NextResponse.json({ error: 'Access denied: User belongs to another institution.' }, { status: 403 });
        }

        // Locate service details from directory
        const service = SAMPLE_SERVICES.find(s => s.id === serviceId);
        const serviceName = service ? service.name : (body.serviceName || 'Community Wellbeing Service');
        const effectiveTier = tier !== undefined ? Number(tier) : (service?.tiers?.[0] ?? 3);

        // Fetch latest assessment for baseline tracking
        const latestAssessment = await Assessment.findOne({ userId: targetUserId })
            .sort({ createdAt: -1 })
            .lean();

        const baselineScore = latestAssessment ? {
            instrument: latestAssessment.instrument,
            score: latestAssessment.totalScore,
            band: latestAssessment.band?.label || ''
        } : null;

        // Consent snapshot: user's consent or explicit toggle
        const userConsent = Boolean(targetUser.consent?.shareWithCounselor);
        const consentSnapshot = sharedConsent !== undefined ? Boolean(sharedConsent) : userConsent;

        // Initial status: user requesting directly accepts referral intent
        const initialStatus = auth.role === 'psychologist' ? 'recommended' : 'accepted';
        const now = new Date();
        const dueAt = calculateDueAt(initialStatus, now);

        const referral = await Referral.create({
            userId: targetUserId,
            instituteId: auth.instituteId,
            tier: effectiveTier,
            serviceId: serviceId || 'srv_custom',
            serviceName,
            status: initialStatus,
            dueAt,
            sharedConsentSnapshot: consentSnapshot,
            assignedCounselorId: auth.role === 'psychologist' ? auth.userId : null,
            baselineScore,
            history: [{
                status: initialStatus,
                at: now,
                by: auth.userId,
                role: auth.role,
                note: note || (auth.role === 'psychologist' ? 'Care referral initiated by counselor.' : 'Support requested by user.')
            }]
        });

        logAudit(auth, 'CREATE_REFERRAL', { targetType: 'Referral', targetId: referral._id }, req);

        return NextResponse.json({
            referral,
            message: 'Support plan referral successfully registered.'
        }, { status: 201 });

    } catch (err) {
        console.error('Create referral error:', err);
        return NextResponse.json({ error: 'Failed to create referral record.' }, { status: 500 });
    }
}
