import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Referral from '@/models/Referral';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    await dbConnect();

    try {
        const referrals = await Referral.find({ userId: auth.userId })
            .sort({ createdAt: -1 })
            .lean({ virtuals: true });

        // Add overdue status flag
        const now = Date.now();
        const enriched = referrals.map(r => {
            const isTerminal = ['followup_done', 'declined', 'cancelled'].includes(r.status);
            const isOverdue = !isTerminal && r.dueAt && now > new Date(r.dueAt).getTime();
            return {
                ...r,
                isOverdue
            };
        });

        return NextResponse.json({ referrals: enriched }, { status: 200 });

    } catch (err) {
        console.error('Fetch my referrals error:', err);
        return NextResponse.json({ error: 'Failed to retrieve referral records.' }, { status: 500 });
    }
}
