import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Session from '@/models/Session';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import CrisisAlert from '@/models/CrisisAlert';
import Referral from '@/models/Referral';
import { calculateSteppedCare } from '@/lib/steppedCare';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();

    try {
        const userObjId = mongoose.Types.ObjectId.isValid(auth.userId)
            ? new mongoose.Types.ObjectId(auth.userId)
            : null;

        const orConditions = [
            { starterId: auth.userId },
            { counselorId: auth.userId }
        ];

        if (userObjId) {
            orConditions.push({ starterId: userObjId });
            orConditions.push({ counselorId: userObjId });
        }

        const sessions = await Session.find({
            $or: orConditions,
            status: 'active'
        })
        .populate('starterId', 'name usn email role consent')
        .sort({ updatedAt: -1 })
        .lean();

        // If requester is a psychologist, compute clinical queue summaries adhering to consent
        const isPsychologist = auth.role === 'psychologist';

        let activeCrisisUserIds = new Set();
        if (isPsychologist && auth.instituteId) {
            const activeAlerts = await CrisisAlert.find({
                instituteId: auth.instituteId,
                status: { $in: ['open', 'acknowledged'] }
            }).select('userId').lean();
            activeCrisisUserIds = new Set(activeAlerts.map(a => a.userId.toString()));
        }

        const formattedSessions = await Promise.all(sessions.map(async (s) => {
            const starterObj = s.starterId;
            const starterIdStr = (starterObj?._id || s.starterId)?.toString();

            let clinicalSummary = null;

            if (isPsychologist && starterIdStr) {
                const hasConsent = Boolean(starterObj?.consent?.shareWithCounselor);
                const hasCrisis = activeCrisisUserIds.has(starterIdStr);

                if (!hasConsent && !hasCrisis) {
                    // Consent not granted and no active crisis override: reveal NO clinical data
                    clinicalSummary = {
                        consentGranted: false,
                        badgeText: 'Consent not granted'
                    };
                } else {
                    // Consent granted or crisis override active: gather screening data
                    const assessments = await Assessment.find({ userId: starterIdStr })
                        .sort({ createdAt: 1 })
                        .lean();

                    if (!assessments || assessments.length === 0) {
                        clinicalSummary = {
                            consentGranted: true,
                            hasAssessments: false,
                            badgeText: 'No screenings yet'
                        };
                    } else {
                        // Group by instrument
                        const byInst = {};
                        assessments.forEach(a => {
                            if (!byInst[a.instrument]) byInst[a.instrument] = [];
                            byInst[a.instrument].push(a);
                        });

                        const phqList = byInst['PHQ-9'] || [];
                        const gadList = byInst['GAD-7'] || [];
                        const whoList = byInst['WHO-5'] || [];

                        const latestAssessment = assessments[assessments.length - 1];
                        const latestInst = latestAssessment.instrument;
                        const latestBand = latestAssessment.band?.label || 'Screened';

                        // Calculate trend arrow based on instrument
                        let trend = '—';
                        let trendLabel = 'baseline';
                        const sameInstList = byInst[latestInst] || [];
                        if (sameInstList.length >= 2) {
                            const cur = sameInstList[sameInstList.length - 1].totalScore;
                            const prev = sameInstList[sameInstList.length - 2].totalScore;
                            const diff = cur - prev;

                            if (latestInst === 'PHQ-9') {
                                if (diff >= 5) { trend = '↑'; trendLabel = 'worsening'; }
                                else if (diff <= -5) { trend = '↓'; trendLabel = 'improving'; }
                                else { trend = '→'; trendLabel = 'stable'; }
                            } else if (latestInst === 'GAD-7') {
                                if (diff >= 4) { trend = '↑'; trendLabel = 'worsening'; }
                                else if (diff <= -4) { trend = '↓'; trendLabel = 'improving'; }
                                else { trend = '→'; trendLabel = 'stable'; }
                            } else if (latestInst === 'WHO-5') {
                                if (diff <= -10) { trend = '↑'; trendLabel = 'worsening'; }
                                else if (diff >= 10) { trend = '↓'; trendLabel = 'improving'; }
                                else { trend = '→'; trendLabel = 'stable'; }
                            }
                        }

                        // Calculate Stepped Care tier
                        const stepped = calculateSteppedCare({
                            latestAssessments: {
                                'PHQ-9': phqList[phqList.length - 1],
                                'GAD-7': gadList[gadList.length - 1],
                                'WHO-5': whoList[whoList.length - 1]
                            },
                            previousAssessments: {
                                'PHQ-9': phqList[phqList.length - 2],
                                'GAD-7': gadList[gadList.length - 2],
                                'WHO-5': whoList[whoList.length - 2]
                            },
                            hasOpenCrisisAlert: hasCrisis
                        });

                        // Check for open referrals
                        const openRef = await Referral.findOne({
                            userId: starterIdStr,
                            status: { $in: ['recommended', 'accepted', 'booked', 'attended'] }
                        }).sort({ updatedAt: -1 }).lean();

                        clinicalSummary = {
                            consentGranted: true,
                            hasAssessments: true,
                            latestInstrument: latestInst,
                            latestScore: latestAssessment.totalScore,
                            latestBand,
                            trend,
                            trendLabel,
                            tier: stepped.tier,
                            tierLabel: stepped.tierLabel,
                            openReferralStatus: openRef ? openRef.status : null,
                            crisisOverrideActive: Boolean(!hasConsent && hasCrisis)
                        };
                    }
                }
            }

            return {
                ...s,
                _id: s._id.toString(),
                starterId: starterObj?._id ? {
                    ...starterObj,
                    _id: starterObj._id.toString(),
                } : (s.starterId?.toString() || s.starterId),
                counselorId: s.counselorId?.toString() || s.counselorId,
                clinicalSummary
            };
        }));

        return NextResponse.json({ sessions: formattedSessions }, { status: 200 });

    } catch (err) {
        console.error('Inbox Error:', err);
        return NextResponse.json({ sessions: [] }, { status: 200 });
    }
}