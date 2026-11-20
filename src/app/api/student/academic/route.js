import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import AcademicRecord from '@/models/AcademicRecord';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['student']);
    if (error) return error;

    await dbConnect();

    try {
        const { searchParams } = new URL(req.url);
        const queryStudentId = searchParams.get('studentId');

        // If another studentId is specified, check against caller's identity
        if (queryStudentId && queryStudentId !== auth.userId.toString()) {
            return NextResponse.json({ message: 'Forbidden: You cannot access another student\'s records.' }, { status: 403 });
        }

        const studentObjectId = new mongoose.Types.ObjectId(auth.userId);

        const records = await AcademicRecord.find({ studentId: studentObjectId })
            .sort({ semester: 1 })
            .lean();

        return NextResponse.json({ records }, { status: 200 });

    } catch (err) {
        console.error('Student Academic API Error:', err);
        return NextResponse.json({ records: [] }, { status: 500 });
    }
}
