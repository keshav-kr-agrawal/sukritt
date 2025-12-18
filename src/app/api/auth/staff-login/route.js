import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function POST(req) {
    await dbConnect();

    try {
        const { loginId, password, instituteId } = await req.json();

        // SECURITY FIX: Search for user matching Login ID AND Institute ID
        const user = await User.findOne({ 
            loginId: loginId,
            instituteId: instituteId, // <--- THIS IS THE FIX
            role: { $in: ['teacher', 'psychologist'] } 
        });

        if (!user) {
            return NextResponse.json({ message: 'Invalid ID or Wrong Institute Selected' }, { status: 401 });
        }

        if (user.password !== password) {
            return NextResponse.json({ message: 'Invalid Password' }, { status: 401 });
        }

        return NextResponse.json({ 
            message: 'Login successful', 
            user: {
                _id: user._id,
                name: user.name,
                role: user.role,
                loginId: user.loginId,
                instituteId: user.instituteId,
                instituteName: user.instituteName
            } 
        }, { status: 200 });

    } catch (error) {
        console.error("Staff Login Error:", error);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}