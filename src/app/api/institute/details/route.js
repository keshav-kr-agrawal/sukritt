import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        await connectDB();

        const institute = await User.findById(auth.userId)
            .select('name email usn teacherIdFormat psychologistIdFormat createdAt')
            .lean();

        if (!institute) {
            return NextResponse.json({ message: 'Institute not found.' }, { status: 404 });
        }

        return NextResponse.json({ institute }, { status: 200 });

    } catch (err) {
        console.error('INSTITUTE DETAILS ERROR:', err);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}