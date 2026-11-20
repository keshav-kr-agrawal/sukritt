import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['student', 'teacher', 'psychologist', 'institute']);
    if (error) return error;

    await dbConnect();

    try {
        const instituteId = auth.role === 'institute' ? auth.userId : auth.instituteId;

        if (!instituteId || !mongoose.Types.ObjectId.isValid(instituteId)) {
            return NextResponse.json({ message: 'Invalid or missing Institute ID.' }, { status: 400 });
        }

        const instituteObjectId = new mongoose.Types.ObjectId(instituteId);

        const counselors = await User.find({
            instituteId: instituteObjectId,
            role: 'psychologist',
        })
        .select('name _id')
        .lean();

        const formattedCounselors = counselors.map(c => ({
            id: c._id.toString(),
            name: c.name,
        }));

        return NextResponse.json({ counselors: formattedCounselors }, { status: 200 });

    } catch (err) {
        console.error('Failed to fetch counselors:', err);
        return NextResponse.json({ message: 'Internal server error fetching counselor list.' }, { status: 500 });
    }
}