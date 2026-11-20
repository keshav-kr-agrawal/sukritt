import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { sanitizeString } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        const body = await req.json();
        const { name, usn } = body;

        const updateData = {};
        if (name) updateData.name = sanitizeString(name);
        if (usn) updateData.usn = sanitizeString(usn);

        await connectDB();

        const updatedUser = await User.findByIdAndUpdate(
            auth.userId,
            updateData,
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return NextResponse.json({ message: 'Institute not found' }, { status: 404 });
        }

        return NextResponse.json({ 
            message: 'Profile Updated', 
            user: { name: updatedUser.name, email: updatedUser.email, usn: updatedUser.usn } 
        }, { status: 200 });

    } catch (err) {
        console.error('UPDATE ERROR:', err);
        return NextResponse.json({ message: 'Update Failed', error: err.message }, { status: 500 });
    }
}