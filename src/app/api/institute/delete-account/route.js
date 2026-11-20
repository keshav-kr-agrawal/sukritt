import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import AcademicRecord from '@/models/AcademicRecord';
import RiskProfile from '@/models/RiskProfile';
import Session from '@/models/Session';
import bcrypt from 'bcryptjs';
import { requireAuth, clearAuthCookie } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function DELETE(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json().catch(() => ({}));
        const password = typeof body.password === 'string' ? body.password : null;

        if (!password) {
            return NextResponse.json(
                { message: 'Confirmation password is required to delete an institute account.' }, 
                { status: 400 }
            );
        }

        const institute = await User.findById(auth.userId).select('+password');
        if (!institute || !institute.password) {
            return NextResponse.json({ message: 'Institute account not found.' }, { status: 404 });
        }

        const isMatch = await bcrypt.compare(password, institute.password);
        if (!isMatch) {
            return NextResponse.json({ message: 'Incorrect password. Account deletion aborted.' }, { status: 401 });
        }

        logAudit(auth, 'DELETE_INSTITUTE_ACCOUNT', { targetType: 'User', targetId: auth.userId }, req);

        // Cascade delete all associated entities
        await User.deleteMany({ instituteId: auth.userId });
        await AcademicRecord.deleteMany({ instituteId: auth.userId });
        await RiskProfile.deleteMany({ instituteId: auth.userId });
        await Session.deleteMany({ instituteId: auth.userId });
        await User.findByIdAndDelete(auth.userId);

        const response = NextResponse.json({ message: 'Institute account and all associated data deleted successfully.' }, { status: 200 });
        return clearAuthCookie(response);

    } catch (err) {
        console.error('Delete Institute Error:', err);
        return NextResponse.json({ message: 'Server error during deletion.' }, { status: 500 });
    }
}