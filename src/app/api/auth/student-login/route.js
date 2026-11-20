import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { signToken, setAuthCookie } from '@/lib/auth';
import { limitLoginAttempts } from '@/lib/rateLimit';
import { sanitizeString, isValidObjectId } from '@/lib/validation';

export async function POST(req) {
    const rateLimitError = limitLoginAttempts(req);
    if (rateLimitError) return rateLimitError;

    await dbConnect();

    try {
        const body = await req.json().catch(() => ({}));
        const usn = sanitizeString(body.usn, 40);
        const accessCode = sanitizeString(body.accessCode || body.password, 60);
        const instituteId = sanitizeString(body.instituteId, 40);

        // Required credentials
        if (!usn || !accessCode || !instituteId) {
            return NextResponse.json(
                { message: 'Institute, USN, and student access code are required.' }, 
                { status: 400 }
            );
        }

        if (!isValidObjectId(instituteId)) {
            return NextResponse.json({ message: 'Invalid institute selected.' }, { status: 400 });
        }

        // Find Student by USN and Institute
        const user = await User.findOne({ 
            usn: usn.toUpperCase(),
            instituteId: instituteId,
            role: 'student'
        }).select('+password');

        if (!user || !user.password) {
            return NextResponse.json({ message: 'Invalid USN or access code.' }, { status: 401 });
        }

        // Verify Access Code with bcrypt
        const isValid = await bcrypt.compare(accessCode, user.password);
        if (!isValid) {
            return NextResponse.json({ message: 'Invalid USN or access code.' }, { status: 401 });
        }

        // Issue JWT & set HTTP-only cookie
        const token = signToken({
            userId: user._id,
            role: 'student',
            instituteId: user.instituteId
        });

        const safeUser = {
            _id: user._id.toString(),
            name: user.name,
            role: 'student',
            usn: user.usn,
            instituteId: user.instituteId.toString()
        };

        const response = NextResponse.json({ 
            message: 'Login successful', 
            user: safeUser 
        }, { status: 200 });

        return setAuthCookie(response, token);

    } catch (error) {
        console.error('Student Login Error:', error);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}