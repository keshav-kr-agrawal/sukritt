import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        await connectDB();
        const institutes = await User.find({ role: 'institute' })
            .select('name _id')
            .sort({ name: 1 })
            .lean();
        return NextResponse.json({ institutes }, { status: 200 });
    } catch (err) {
        console.error('Error fetching institutes:', err);
        return NextResponse.json({ message: 'Error fetching institutes' }, { status: 500 });
    }
}