import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Session from '@/models/Session';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { sanitizeString } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['psychologist']);
    if (error) return error;

    await dbConnect();

    try {
        const { sessionId, severity, problemType, isReported } = await req.json();

        if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
            return NextResponse.json({ message: 'Valid Session ID is required' }, { status: 400 });
        }

        const session = await Session.findById(sessionId);
        if (!session) {
            return NextResponse.json({ message: 'Session not found' }, { status: 404 });
        }

        // Psychologists can update severity/problemType only on sessions they participate in
        if (session.counselorId.toString() !== auth.userId.toString()) {
            return NextResponse.json({ message: 'Forbidden: You can only update sessions you participate in.' }, { status: 403 });
        }

        if (severity) session.severity = sanitizeString(severity);
        if (problemType) session.problemType = sanitizeString(problemType);
        if (isReported !== undefined) session.isReported = Boolean(isReported);
        session.updatedAt = new Date();

        await session.save();

        return NextResponse.json({ session }, { status: 200 });

    } catch (err) {
        console.error('Update Session Error:', err);
        return NextResponse.json({ message: 'Update failed: ' + err.message }, { status: 500 });
    }
}