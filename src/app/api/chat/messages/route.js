import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import Session from '@/models/Session';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { decrypt } from '@/lib/crypto';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();

    try {
        const { searchParams } = new URL(req.url);
        const sessionId = searchParams.get('sessionId');

        if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
            return NextResponse.json({ messages: [], message: 'Valid Session ID is required' }, { status: 400 });
        }

        const session = await Session.findById(sessionId);
        if (!session) {
            return NextResponse.json({ message: 'Session not found' }, { status: 404 });
        }

        const callerId = auth.userId.toString();
        const starterId = session.starterId?.toString();
        const counselorId = session.counselorId?.toString();

        // Only participants in the session are authorized to read messages
        if (callerId !== starterId && callerId !== counselorId) {
            return NextResponse.json({ message: 'Forbidden: You are not a participant in this session' }, { status: 403 });
        }

        // Audit log: Counselor reading patient chat session
        if (auth.role === 'psychologist') {
            logAudit(auth, 'VIEW_CHAT_SESSION', { targetType: 'Session', targetId: sessionId }, req);
        }

        // Fetch messages for this session
        const messages = await Message.find({ sessionId }).sort({ timestamp: 1 }).lean();

        // Decrypt messages at rest (handles v1: prefix and legacy plaintext fallback)
        const decryptedMessages = messages.map(m => ({
            ...m,
            _id: m._id.toString(),
            senderId: m.senderId?.toString() || m.senderId,
            content: decrypt(m.content),
        }));

        return NextResponse.json({ messages: decryptedMessages }, { status: 200 });

    } catch (err) {
        console.error('Fetch Messages Error:', err);
        return NextResponse.json({ message: 'Error fetching messages' }, { status: 500 });
    }
}