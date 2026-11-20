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
        const inputId = sanitizeString(body.staffId || body.loginId, 80);
        const password = typeof body.password === 'string' ? body.password : null;
        const instituteId = sanitizeString(body.instituteId, 40);

        if (!inputId || !password || !instituteId) {
            return NextResponse.json({ message: 'Missing required credentials' }, { status: 400 });
        }

        if (!isValidObjectId(instituteId)) {
            return NextResponse.json({ message: 'Invalid institute selection' }, { status: 400 });
        }

        // 1. Find Staff User in specific institute (prevent NoSQL injection by using sanitized strings)
        const user = await User.findOne({ 
            $or: [{ loginId: inputId }, { email: inputId.toLowerCase() }],
            instituteId: instituteId,
            role: { $in: ['teacher', 'psychologist'] }
        }).select('+password'); 

        if (!user || !user.password) {
            return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }

        // 2. PASSWORD CHECK: strictly bcrypt only (no plaintext fallback)
        let isValid = false;
        try {
            isValid = await bcrypt.compare(password, user.password);
        } catch {
            isValid = false;
        }

        if (!isValid) {
            return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }

        // 3. Issue Token & Set Cookie
        const token = signToken({
            userId: user._id,
            role: user.role,
            instituteId: user.instituteId
        });

        const safeUser = {
            _id: user._id.toString(),
            name: user.name,
            role: user.role,
            instituteId: user.instituteId.toString(),
            loginId: user.loginId
        };

        const response = NextResponse.json({ 
            message: 'Login successful',
            user: safeUser
        }, { status: 200 });

        return setAuthCookie(response, token);

    } catch (error) {
        console.error('Staff Login Error:', error);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}