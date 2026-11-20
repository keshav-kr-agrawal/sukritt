import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Assessment from '@/models/Assessment';
import CrisisAlert from '@/models/CrisisAlert';
import Referral from '@/models/Referral';
import { INSTRUMENTS, extractDrivers } from '@/lib/instruments';

export async function POST(req) {
    // 1. Authorize: Student or Teacher only
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    try {
        const body = await req.json();
        const { instrument, answers } = body;

        // 2. Validate instrument
        if (!instrument || !INSTRUMENTS[instrument]) {
            return NextResponse.json({
                error: `Invalid instrument. Supported instruments: ${Object.keys(INSTRUMENTS).join(', ')}`
            }, { status: 400 });
        }

        const instConfig = INSTRUMENTS[instrument];

        // 3. Validate answers array
        if (!answers || !Array.isArray(answers) || answers.length !== instConfig.items.length) {
            return NextResponse.json({
                error: `All ${instConfig.items.length} questions must be answered for ${instrument}.`
            }, { status: 400 });
        }

        const validValues = new Set(instConfig.options.map(opt => opt.value));
        const sanitizedAnswers = [];

        for (const item of instConfig.items) {
            const found = answers.find(a => a.itemId === item.id);
            if (!found || found.value === undefined || found.value === null) {
                return NextResponse.json({
                    error: `Missing answer for item ${item.id}: "${item.text}"`
                }, { status: 400 });
            }

            const numValue = Number(found.value);
            if (!validValues.has(numValue)) {
                return NextResponse.json({
                    error: `Invalid score value for item ${item.id}. Expected one of: ${Array.from(validValues).join(', ')}`
                }, { status: 400 });
            }

            sanitizedAnswers.push({
                itemId: item.id,
                value: numValue
            });
        }

        // 4. Compute scores and clinical interpretations server-side (never trusting client scores)
        const scoreResult = instConfig.scoreFn(sanitizedAnswers);
        const { totalScore, band, item9Value, flags = [] } = scoreResult;
        const drivers = extractDrivers(instrument, sanitizedAnswers);

        await dbConnect();

        // 5. Crisis check: PHQ-9 Item 9 (thoughts of self-harm / being better off dead)
        let isCrisisTriggered = false;
        if (instrument === 'PHQ-9' && typeof item9Value === 'number' && item9Value >= 1) {
            isCrisisTriggered = true;
            if (!flags.includes('self_harm_risk')) {
                flags.push('self_harm_risk');
            }

            try {
                await CrisisAlert.create({
                    userId: auth.userId,
                    instituteId: auth.instituteId,
                    source: 'assessment',
                    status: 'open',
                    alertedAt: new Date(),
                    escalationLevel: 0
                });
            } catch (alertErr) {
                console.error('Error creating assessment CrisisAlert:', alertErr);
            }
        }

        // 6. Persist immutable assessment record
        const assessment = await Assessment.create({
            userId: auth.userId,
            instituteId: auth.instituteId,
            role: auth.role,
            instrument,
            answers: sanitizedAnswers,
            totalScore,
            band: {
                key: band.bandKey,
                label: band.label,
                color: band.color,
                whatThisMeans: band.whatThisMeans,
                whatThisDoesNotMean: band.whatThisDoesNotMean,
                suggestedNextStep: band.suggestedNextStep
            },
            item9Value: instrument === 'PHQ-9' ? item9Value : null,
            flags,
            drivers,
            createdAt: new Date()
        });

        // 7. Second-visit tracking: Check if the user has an attended/active referral with baseline score
        try {
            const attendedReferral = await Referral.findOne({
                userId: auth.userId,
                status: { $in: ['attended', 'followup_done', 'booked'] },
                'baselineScore.instrument': instrument
            }).sort({ createdAt: -1 });

            if (attendedReferral && attendedReferral.baselineScore?.score !== undefined) {
                const initialScore = attendedReferral.baselineScore.score;
                const delta = totalScore - initialScore;
                const isImprovement = instrument === 'WHO-5' ? delta > 0 : delta < 0;
                const changeLabel = delta === 0 ? 'Stable' : isImprovement ? 'improving' : 'elevating';
                
                attendedReferral.symptomChange = {
                    instrument,
                    initialScore,
                    latestScore: totalScore,
                    delta,
                    text: `${instrument} went from ${initialScore} to ${totalScore} (${changeLabel} since referral)`,
                    recordedAt: new Date()
                };
                await attendedReferral.save();
            }
        } catch (refErr) {
            console.error('Error recording post-referral symptom change:', refErr);
        }

        return NextResponse.json({
            assessment,
            crisis: isCrisisTriggered,
            message: 'Assessment completed and securely recorded.'
        }, { status: 201 });

    } catch (err) {
        console.error('Assessment Submission Error:', err);
        return NextResponse.json({ error: 'Internal server error while processing assessment.' }, { status: 500 });
    }
}
