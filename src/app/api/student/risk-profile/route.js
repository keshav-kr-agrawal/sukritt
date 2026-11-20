import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import RiskProfile from '@/models/RiskProfile';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['student', 'psychologist']);
    if (error) return error;

    await dbConnect();

    try {
        const { searchParams } = new URL(req.url);
        const queryStudentId = searchParams.get('studentId');

        let targetStudentId;

        if (auth.role === 'student') {
            // A student can only view their own risk profile
            if (queryStudentId && queryStudentId !== auth.userId.toString()) {
                return NextResponse.json({ message: 'Forbidden: You cannot access another student\'s risk profile.' }, { status: 403 });
            }
            targetStudentId = auth.userId;
        } else if (auth.role === 'psychologist') {
            if (!queryStudentId || !mongoose.Types.ObjectId.isValid(queryStudentId)) {
                return NextResponse.json({ message: 'Valid student ID is required.' }, { status: 400 });
            }

            // Verify the student belongs to the psychologist's institute
            const student = await User.findOne({
                _id: new mongoose.Types.ObjectId(queryStudentId),
                instituteId: new mongoose.Types.ObjectId(auth.instituteId),
                role: 'student',
            });

            if (!student) {
                return NextResponse.json({ message: 'Student not found in your institution.' }, { status: 404 });
            }

            targetStudentId = queryStudentId;

            // Audit log: Counselor viewing student risk profile
            logAudit(auth, 'VIEW_RISK_PROFILE', { targetType: 'User', targetId: targetStudentId }, req);
        }

        const profile = await RiskProfile.findOne({
            studentId: new mongoose.Types.ObjectId(targetStudentId),
        }).lean();

        return NextResponse.json({ profile: profile || null }, { status: 200 });

    } catch (err) {
        console.error('Risk Profile GET Error:', err);
        return NextResponse.json({ profile: null }, { status: 500 });
    }
}
