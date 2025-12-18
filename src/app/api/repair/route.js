import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function GET() {
    await dbConnect();
    try {
        // 1. Drop the specific index that causes the error
        // We try-catch it because if it's already gone, we don't want to crash.
        try {
            await User.collection.dropIndex('email_1'); 
            console.log('✅ Dropped email_1 index');
        } catch (e) {
            console.log('Index email_1 not found (Good!)');
        }
        
        // 2. Sync Indexes: Tells MongoDB "Look at my new User.js file and use THOSE rules only"
        await User.syncIndexes();

        return NextResponse.json({ 
            message: '✅ SUCCESS: Database fixed. "Unique Email" rule is gone. Real-time sync ready.' 
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ 
            message: 'Repair Log: ' + error.message 
        }, { status: 500 });
    }
}