import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { isValidObjectId, generateStudentAccessCode } from '@/lib/validation';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json().catch(() => ({}));
        const { studentId } = body;

        if (!isValidObjectId(studentId)) {
            return NextResponse.json({ message: 'Valid student ID is required.' }, { status: 400 });
        }

        const student = await User.findOne({
            _id: studentId,
            instituteId: auth.userId,
            role: 'student'
        });

        if (!student) {
            return NextResponse.json({ message: 'Student not found in this institution.' }, { status: 404 });
        }

        // Generate new unambiguous 8-character access code
        const newAccessCode = generateStudentAccessCode(8);
        student.password = await bcrypt.hash(newAccessCode, 10);
        await student.save();

        logAudit(auth, 'RESET_ACCESS_CODE', { targetType: 'User', targetId: student._id.toString() }, req);

        return NextResponse.json({
            message: 'Access code reset successfully. This code is shown once.',
            accessCode: newAccessCode,
            student: {
                _id: student._id.toString(),
                name: student.name,
                usn: student.usn
            }
        }, { status: 200 });

    } catch (err) {
        console.error('Reset Access Code Error:', err);
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}
