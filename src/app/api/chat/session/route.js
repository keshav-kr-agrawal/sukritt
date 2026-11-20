import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Session from '@/models/Session';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json();
        const { counselorId } = body;

        if (!counselorId || !mongoose.Types.ObjectId.isValid(counselorId)) {
            return NextResponse.json({ message: 'Valid Counselor ID is required' }, { status: 400 });
        }

        // Verify counselor is a psychologist in the same institution
        const counselor = await User.findOne({
            _id: new mongoose.Types.ObjectId(counselorId),
            instituteId: new mongoose.Types.ObjectId(auth.instituteId),
            role: 'psychologist',
        });

        if (!counselor) {
            return NextResponse.json({ message: 'Counselor not found in your institution' }, { status: 404 });
        }

        const starterObjectId = new mongoose.Types.ObjectId(auth.userId);
        const counselorObjectId = new mongoose.Types.ObjectId(counselorId);

        // Check for existing active session between student/teacher and counselor
        let session = await Session.findOne({
            starterId: starterObjectId,
            counselorId: counselorObjectId,
            status: 'active',
        });

        if (!session) {
            session = await Session.create({
                starterId: starterObjectId,
                counselorId: counselorObjectId,
                instituteId: new mongoose.Types.ObjectId(auth.instituteId),
                status: 'active',
                isAnonymous: true,
                severity: 'Pending',
            });
        }

        return NextResponse.json({ session }, { status: 200 });

    } catch (err) {
        console.error('Create Session Error:', err);
        return NextResponse.json({ message: 'Server Error: ' + err.message }, { status: 500 });
    }
}