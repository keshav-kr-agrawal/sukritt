import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { signToken, setAuthCookie } from '@/lib/auth';
import { limitLoginAttempts } from '@/lib/rateLimit';
import { sanitizeString } from '@/lib/validation';

export async function POST(req) {
    const rateLimitError = limitLoginAttempts(req);
    if (rateLimitError) return rateLimitError;

    await dbConnect();
    
    try {
        const body = await req.json().catch(() => ({}));
        const email = sanitizeString(body.email, 120);
        const password = typeof body.password === 'string' ? body.password : null;

        if (!email || !password) {
            return NextResponse.json({ message: 'Email and password required.' }, { status: 400 });
        }

        // Find Institute by Email
        const user = await User.findOne({ 
            email: email.toLowerCase(),
            role: 'institute' 
        }).select('+password');

        if (!user || !user.password) {
            return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 });
        }

        // Verify Password via bcrypt only
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 });
        }

        const safeUser = {
            _id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: 'institute',
            instituteId: user._id.toString()
        };

        const token = signToken({
            userId: user._id,
            role: 'institute',
            instituteId: user._id
        });

        const response = NextResponse.json({ 
            message: 'Login successful', 
            user: safeUser 
        }, { status: 200 });

        return setAuthCookie(response, token);

    } catch (error) {
        console.error('Institute Login Error:', error);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}