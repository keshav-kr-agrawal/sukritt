import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    await dbConnect();
    try {
        const institutes = await User.find({ 
            role: { $in: ['admin', 'institute'] } 
        })
        .select('name _id')
        .sort({ name: 1 })
        .lean();

        return NextResponse.json({ institutes }, { 
            status: 200,
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
            }
        });
    } catch (error) {
        console.error('Institute Fetch Error:', error);
        return NextResponse.json({ message: 'Error fetching institutes' }, { status: 500 });
    }
}