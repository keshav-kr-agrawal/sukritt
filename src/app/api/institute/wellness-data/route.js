import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Session from '@/models/Session';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const K_ANONYMITY_THRESHOLD = 10;

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        await connectDB();
        const instObj = new mongoose.Types.ObjectId(auth.userId);

        const totalSessions = await Session.countDocuments({ instituteId: instObj });

        if (totalSessions < K_ANONYMITY_THRESHOLD) {
            return NextResponse.json({
                message: 'Cohort too small for anonymous wellness data reporting.',
                suppressed: true,
                totalSessions: totalSessions > 0 ? '< 10' : 0,
                data: []
            }, { status: 200 });
        }

        const aggregated = await Session.aggregate([
            { $match: { instituteId: instObj } },
            {
                $group: {
                    _id: '$severity',
                    count: { $sum: 1 }
                }
            }
        ]);

        const data = aggregated.map(item => {
            if (item.count < K_ANONYMITY_THRESHOLD) {
                return { severity: item._id || 'Pending', count: null, suppressed: true };
            }
            return { severity: item._id || 'Pending', count: item.count, suppressed: false };
        });

        return NextResponse.json({
            message: 'Wellness data aggregated with privacy protection.',
            suppressed: false,
            totalSessions,
            data
        }, { status: 200 });

    } catch (err) {
        console.error('GET WELLNESS DATA ERROR:', err);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}