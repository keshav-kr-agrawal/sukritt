import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { computeInstituteMetrics } from '@/lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute', 'psychologist']);
    if (error) return error;

    await dbConnect();

    try {
        const instituteId = auth.role === 'institute' ? auth.userId : auth.instituteId;
        if (!instituteId) {
            return NextResponse.json({ error: 'Institute identifier missing from session.' }, { status: 400 });
        }

        const isPsychologistView = auth.role === 'psychologist';
        const summary = await computeInstituteMetrics({
            instituteId,
            isPsychologistView
        });

        return NextResponse.json(summary, { status: 200 });
    } catch (err) {
        console.error('Metrics API Error:', err);
        return NextResponse.json({ error: 'Failed to compute institutional outcome metrics.' }, { status: 500 });
    }
}
