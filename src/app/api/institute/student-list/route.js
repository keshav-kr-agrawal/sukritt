import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const instituteObjectId = new mongoose.Types.ObjectId(auth.userId);
        const students = await User.find({
            instituteId: instituteObjectId,
            role: 'student'
        })
        .select('-password')
        .sort({ createdAt: -1 })
        .lean();

        return NextResponse.json({ students }, { status: 200 });
    } catch (err) {
        console.error('Student List Error:', err);
        return NextResponse.json({ students: [] }, { status: 500 });
    }
}