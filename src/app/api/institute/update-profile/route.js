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
        const { name, usn, teacherIdFormat, psychologistIdFormat } = body;

        const updateData = {};
        if (name !== undefined) {
            const sanitized = sanitizeString(name);
            if (sanitized) updateData.name = sanitized;
        }
        if (usn !== undefined) {
            updateData.usn = sanitizeString(usn);
        }
        if (teacherIdFormat !== undefined) {
            updateData.teacherIdFormat = sanitizeString(teacherIdFormat);
        }
        if (psychologistIdFormat !== undefined) {
            updateData.psychologistIdFormat = sanitizeString(psychologistIdFormat);
        }

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ message: 'No valid fields provided for update.' }, { status: 400 });
        }

        await connectDB();

        const updatedUser = await User.findByIdAndUpdate(
            auth.userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return NextResponse.json({ message: 'Institute not found.' }, { status: 404 });
        }

        return NextResponse.json({
            message: 'Profile updated successfully.',
            user: updatedUser,
        }, { status: 200 });

    } catch (err) {
        console.error('PROFILE UPDATE ERROR:', err);
        return NextResponse.json({ message: 'Server Error: ' + err.message }, { status: 500 });
    }
}