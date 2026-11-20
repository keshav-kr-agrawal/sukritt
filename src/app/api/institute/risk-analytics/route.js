import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import Referral from '@/models/Referral';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const K_ANONYMITY_THRESHOLD = 10;

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const instObj = new mongoose.Types.ObjectId(auth.userId);

        const totalStudents = await User.countDocuments({ instituteId: instObj, role: 'student' });

        // 1. Strict Privacy Filter: ONLY include users who granted 'shareAnonymisedStats: true'
        const optedInUsers = await User.find({
            instituteId: instObj,
            role: 'student',
            'consent.shareAnonymisedStats': true
        }).select('_id').lean();

        const optedInIds = optedInUsers.map(u => u._id);
        const optedInCount = optedInIds.length;

        // 2. k-Anonymity Guardrail: If opted-in cohort < 10, suppress all aggregates
        if (optedInCount < K_ANONYMITY_THRESHOLD) {
            return NextResponse.json({
                cohortSuppressed: true,
                message: 'Cohort too small for anonymous institutional reporting. Minimum 10 consented students required (k >= 10 differential privacy threshold).',
                totalStudents,
                optedInCount: optedInCount > 0 ? '< 10' : 0,
                assessedRate: null,
                instruments: {},
                referralFunnel: {},
            }, { status: 200 });
        }

        // 3. Assessed Rate among opted-in users
        const distinctAssessed = await Assessment.distinct('userId', {
            instituteId: instObj,
            userId: { $in: optedInIds }
        });
        const assessedCount = distinctAssessed.length;
        const assessedRate = optedInCount > 0 ? Math.round((assessedCount / optedInCount) * 100) : 0;

        // 4. Band Distribution per Instrument (PHQ-9, GAD-7, WHO-5)
        const instrumentsList = ['PHQ-9', 'GAD-7', 'WHO-5'];
        const instrumentBands = {};

        for (const instId of instrumentsList) {
            const bandAgg = await Assessment.aggregate([
                {
                    $match: {
                        instituteId: instObj,
                        instrument: instId,
                        userId: { $in: optedInIds }
                    }
                },
                { $sort: { createdAt: -1 } },
                {
                    $group: {
                        _id: '$userId',
                        latestBand: { $first: '$band.label' }
                    }
                },
                {
                    $group: {
                        _id: '$latestBand',
                        count: { $sum: 1 }
                    }
                }
            ]);

            instrumentBands[instId] = bandAgg.map(b => {
                const isSuppressed = b.count > 0 && b.count < K_ANONYMITY_THRESHOLD;
                return {
                    band: b._id || 'Unknown',
                    count: isSuppressed ? null : b.count,
                    suppressed: isSuppressed,
                    display: isSuppressed ? '< 10' : String(b.count)
                };
            });
        }

        // 5. Referral Lifecycle Funnel Counts
        const referralAgg = await Referral.aggregate([
            {
                $match: {
                    instituteId: instObj,
                    userId: { $in: optedInIds }
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const funnelMap = {};
        referralAgg.forEach(r => { funnelMap[r._id] = r.count; });

        const funnelStatuses = ['recommended', 'accepted', 'booked', 'attended', 'followup_done'];
        const referralFunnel = funnelStatuses.map(status => {
            const rawCount = funnelMap[status] || 0;
            const isSuppressed = rawCount > 0 && rawCount < K_ANONYMITY_THRESHOLD;
            return {
                status,
                count: isSuppressed ? null : rawCount,
                suppressed: isSuppressed,
                display: isSuppressed ? '< 10' : String(rawCount)
            };
        });

        // 6. Return strictly aggregate metrics - zero individual identifiers or PII
        return NextResponse.json({
            cohortSuppressed: false,
            totalStudents,
            optedInCount,
            assessedCount: assessedCount < K_ANONYMITY_THRESHOLD ? null : assessedCount,
            assessedRate,
            instruments: instrumentBands,
            referralFunnel,
            governanceNotice: 'All data is aggregated with k >= 10 small-cell suppression. Opt-in consent verified.'
        }, { status: 200 });

    } catch (err) {
        console.error('Risk Analytics Error:', err);
        return NextResponse.json({ message: 'Server error generating institutional analytics.' }, { status: 500 });
    }
}
