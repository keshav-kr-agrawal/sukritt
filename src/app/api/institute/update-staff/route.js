import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { sanitizeString } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        const { staffId, name } = await req.json();

        if (!staffId || !name || !mongoose.Types.ObjectId.isValid(staffId)) {
            return NextResponse.json({ message: 'Valid staff ID and name are required.' }, { status: 400 });
        }

        const sanitizedName = sanitizeString(name);
        if (!sanitizedName) {
            return NextResponse.json({ message: 'Valid name is required.' }, { status: 400 });
        }

        await connectDB();

        // Confirm the target staff belongs to auth.userId (institute)
        const staff = await User.findOne({
            _id: new mongoose.Types.ObjectId(staffId),
            instituteId: new mongoose.Types.ObjectId(auth.userId),
            role: { $in: ['teacher', 'psychologist'] },
        });

        if (!staff) {
            return NextResponse.json({ message: 'Staff member not found in your institution.' }, { status: 404 });
        }

        staff.name = sanitizedName;
        await staff.save();

        return NextResponse.json({ 
            message: 'Staff details updated successfully.', 
            staff: {
                _id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role,
                usn: staff.usn,
            } 
        }, { status: 200 });

    } catch (err) {
        console.error('STAFF UPDATE ERROR:', err);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}