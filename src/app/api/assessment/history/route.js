import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Assessment from '@/models/Assessment';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    // 1. Authorize: Student or Teacher viewing own history
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    try {
        const { searchParams } = new URL(req.url);
        const instrument = searchParams.get('instrument');

        await dbConnect();

        const query = { userId: auth.userId };
        if (instrument && ['PHQ-9', 'GAD-7', 'WHO-5'].includes(instrument)) {
            query.instrument = instrument;
        }

        const history = await Assessment.find(query)
            .sort({ createdAt: 1 })
            .lean();

        return NextResponse.json({ history }, { status: 200 });

    } catch (err) {
        console.error('Assessment History Error:', err);
        return NextResponse.json({ error: 'Failed to retrieve assessment history.' }, { status: 500 });
    }
}
