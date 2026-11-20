import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { sanitizeString, validatePassword, generateStudentAccessCode, generateStaffPassword } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();
    
    try {
        const body = await req.json().catch(() => ({}));
        const role = sanitizeString(body.role, 30);
        const entries = Array.isArray(body.entries) ? body.entries : [];

        if (!role || !entries.length) {
            return NextResponse.json({ message: 'No valid user entries provided.' }, { status: 400 });
        }

        if (!['student', 'teacher', 'psychologist'].includes(role)) {
            return NextResponse.json({ message: 'Invalid role specified.' }, { status: 400 });
        }

        const instituteObjectId = new mongoose.Types.ObjectId(auth.userId);

        let createdCount = 0;
        const errors = [];
        const generatedCredentials = [];

        const generateUniqueLoginId = async (prefix) => {
            for (let i = 0; i < 10; i++) {
                const randomNum = Math.floor(100000 + Math.random() * 900000);
                const candidate = `${prefix}-${randomNum}`;
                const exists = await User.exists({ loginId: candidate });
                if (!exists) return candidate;
            }
            return null;
        };

        for (const entry of entries) {
            const name = sanitizeString(entry.name, 120);
            if (!name) {
                errors.push('Row skipped: name is required.');
                continue;
            }

            const newUser = {
                name,
                role,
                instituteId: instituteObjectId,
                status: 'active'
            };

            // --- STUDENT LOGIC ---
            if (role === 'student') {
                const usn = sanitizeString(entry.usn, 40);
                if (!usn) {
                    errors.push(`${name}: Missing USN.`);
                    continue;
                }

                const upperUsn = usn.toUpperCase();
                const existingUsn = await User.findOne({ usn: upperUsn });
                if (existingUsn) {
                    errors.push(`${name}: USN ${upperUsn} already exists.`);
                    continue;
                }

                // Generate random unambiguous 8-character access code
                const accessCode = generateStudentAccessCode(8);
                newUser.usn = upperUsn;
                newUser.password = await bcrypt.hash(accessCode, 10);

                try {
                    await User.create(newUser);
                    createdCount++;
                    generatedCredentials.push({
                        name,
                        usn: upperUsn,
                        accessCode,
                        role: 'student'
                    });
                } catch (err) {
                    errors.push(`${name}: Failed to create student (${err.message}).`);
                }
            }

            // --- STAFF LOGIC (Teacher / Psychologist) ---
            if (role === 'teacher' || role === 'psychologist') {
                const prefix = role === 'teacher' ? 'TCHR' : 'PSYCH';
                const uniqueLoginId = await generateUniqueLoginId(prefix);
                if (!uniqueLoginId) {
                    errors.push(`${name}: Could not generate unique login ID.`);
                    continue;
                }
                newUser.loginId = uniqueLoginId;

                let rawPassword = typeof entry.password === 'string' && entry.password.trim() ? entry.password.trim() : null;
                if (rawPassword) {
                    if (!validatePassword(rawPassword)) {
                        errors.push(`${name}: Password must be at least 8 characters with at least one letter and number.`);
                        continue;
                    }
                } else {
                    rawPassword = generateStaffPassword(10);
                }

                newUser.password = await bcrypt.hash(rawPassword, 10);

                try {
                    await User.create(newUser);
                    createdCount++;
                    generatedCredentials.push({
                        name,
                        loginId: uniqueLoginId,
                        password: rawPassword,
                        role
                    });
                } catch (err) {
                    errors.push(`${name}: Failed to create staff (${err.message}).`);
                }
            }
        }

        return NextResponse.json({ 
            message: createdCount > 0 
                ? `Successfully added ${createdCount} account(s)${errors.length ? ' with some issues' : ''}.` 
                : (errors[0] || 'No users added.'),
            count: createdCount, 
            errors,
            credentials: generatedCredentials // One-time disclosure of generated credentials
        }, { status: 200 });

    } catch (error) {
        console.error('Generate Staff Error:', error);
        return NextResponse.json({ message: 'Server Error' }, { status: 500 });
    }
}