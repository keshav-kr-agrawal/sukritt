import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { requireAuth, clearAuthCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();

    try {
        const user = await User.findById(auth.userId).select('-password').lean();
        if (!user) {
            const res = NextResponse.json({ message: 'User not found' }, { status: 401 });
            return clearAuthCookie(res);
        }

        let instituteName = null;
        if (user.role === 'institute') {
            instituteName = user.name;
        } else if (user.instituteId) {
            const inst = await User.findById(user.instituteId).select('name').lean();
            if (inst) instituteName = inst.name;
        }

        return NextResponse.json({
            user: {
                _id: user._id.toString(),
                name: user.name,
                email: user.email || null,
                role: user.role,
                usn: user.usn || null,
                loginId: user.loginId || null,
                instituteId: user.instituteId ? user.instituteId.toString() : user._id.toString(),
                instituteName: instituteName || 'Campus Portal',
                consent: user.consent || {
                    shareWithCounselor: false,
                    shareAnonymisedStats: false,
                    shareCareSummary: false
                },
                demographics: user.demographics || {},
                consentCompleted: Boolean(user.consentCompleted)
            }
        }, { status: 200 });

    } catch (err) {
        console.error('Auth /me Error:', err);
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}
