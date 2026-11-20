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

        const staff = await User.find({ 
            instituteId: instituteObjectId, 
            role: { $in: ['teacher', 'psychologist'] } 
        })
        .select('_id name role loginId email status createdAt')
        .sort({ createdAt: -1 })
        .lean();

        return NextResponse.json({ staff }, { status: 200 });
    } catch (error) {
        console.error('Fetch Staff List Error:', error);
        return NextResponse.json({ staff: [] }, { status: 500 });
    }
}