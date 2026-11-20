import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import AcademicRecord from '@/models/AcademicRecord';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const { searchParams } = new URL(req.url);
        const studentId = searchParams.get('studentId');

        if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
            return NextResponse.json({ message: 'Invalid student ID.' }, { status: 400 });
        }

        // Institute may only view students belonging to its own institution
        // Explicitly exclude all wellbeing/risk fields for privacy protection
        const student = await User.findOne({
            _id: new mongoose.Types.ObjectId(studentId),
            instituteId: new mongoose.Types.ObjectId(auth.userId),
            role: 'student'
        })
        .select('name usn email semester department createdAt updatedAt')
        .lean();

        if (!student) {
            return NextResponse.json({ message: 'Student not found in your institution.' }, { status: 404 });
        }

        // Fetch academic records for this student
        const academicRecords = await AcademicRecord.find({
            studentId: student._id,
            instituteId: new mongoose.Types.ObjectId(auth.userId)
        })
        .sort({ semester: 1 })
        .lean();

        return NextResponse.json({ student, academicRecords }, { status: 200 });

    } catch (err) {
        console.error('Student Profile Error:', err);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}
