import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { sanitizeString, validatePassword } from '@/lib/validation';
import { limitLoginAttempts } from '@/lib/rateLimit';

export async function POST(req) {
    const rateLimitError = limitLoginAttempts(req);
    if (rateLimitError) return rateLimitError;

    await dbConnect();
    
    try {
        const body = await req.json().catch(() => ({}));
        const name = sanitizeString(body.name, 120);
        const email = sanitizeString(body.email, 120);
        const password = typeof body.password === 'string' ? body.password : '';

        // 1. Validation
        if (!name || !email || !password) {
            return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
        }

        // 2. Enforce strong password policy
        if (!validatePassword(password)) {
            return NextResponse.json({ 
                message: 'Password must be at least 8 characters long and contain at least one letter and one number.' 
            }, { status: 400 });
        }

        // 3. Check if Institute email already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return NextResponse.json({ message: 'Email already registered.' }, { status: 400 });
        }

        // 4. Hash Password with bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Create Institute User
        await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'institute',
            status: 'active'
        });

        return NextResponse.json({ message: 'Institute registered successfully.' }, { status: 201 });

    } catch (error) {
        console.error('Registration Error:', error);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}