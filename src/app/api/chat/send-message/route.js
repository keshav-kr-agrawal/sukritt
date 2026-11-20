import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import Session from '@/models/Session';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { encrypt } from '@/lib/crypto';
import { validateMessageContent } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json();
        const { sessionId, content } = body;

        if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
            return NextResponse.json({ message: 'Valid Session ID is required' }, { status: 400 });
        }

        const validContent = validateMessageContent(content);
        if (!validContent) {
            return NextResponse.json({ message: 'Message content is required and must not exceed 2000 characters.' }, { status: 400 });
        }

        const session = await Session.findById(sessionId);
        if (!session) {
            return NextResponse.json({ message: 'Session not found' }, { status: 404 });
        }

        const callerId = auth.userId.toString();
        const starterId = session.starterId?.toString();
        const counselorId = session.counselorId?.toString();

        // Only participants can send messages to this session
        if (callerId !== starterId && callerId !== counselorId) {
            return NextResponse.json({ message: 'Forbidden: You are not a participant in this session' }, { status: 403 });
        }

        // Encrypt message content at rest using AES-256-GCM (starts with "v1:")
        const encryptedContent = encrypt(validContent);

        const senderObjectId = mongoose.Types.ObjectId.isValid(auth.userId)
            ? new mongoose.Types.ObjectId(auth.userId)
            : auth.userId;

        const message = await Message.create({
            sessionId,
            senderId: senderObjectId,
            content: encryptedContent,
            timestamp: new Date(),
        });

        // Update session timestamp so newest active chats appear first
        session.updatedAt = new Date();
        await session.save();

        return NextResponse.json({
            message: {
                _id: message._id.toString(),
                sessionId: message.sessionId,
                senderId: callerId,
                content: validContent, // Return plaintext to the sender for immediate UI display
                timestamp: message.timestamp,
            }
        }, { status: 200 });

    } catch (err) {
        console.error('Send Msg Error:', err);
        return NextResponse.json({ message: 'Failed to send message: ' + err.message }, { status: 500 });
    }
}