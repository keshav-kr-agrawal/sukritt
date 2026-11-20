import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import AcademicRecord from '@/models/AcademicRecord';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';
import { sanitizeString } from '@/lib/validation';

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json();
        const { semester, academicYear, entries } = body;
        // entries: [{ usn, subjects: [{ name, attendancePresent, attendanceTotal }] }]

        if (!semester || !academicYear || !Array.isArray(entries) || entries.length === 0) {
            return NextResponse.json({ message: 'Missing semester, academicYear, or entries.' }, { status: 400 });
        }

        const instObjId = new mongoose.Types.ObjectId(auth.userId);
        let updatedCount = 0;
        const errors = [];

        for (const entry of entries) {
            try {
                const { usn, subjects } = entry;
                if (!usn || !Array.isArray(subjects) || subjects.length === 0) {
                    errors.push('Row skipped: missing USN or subjects.');
                    continue;
                }

                const cleanUsn = sanitizeString(usn).toUpperCase();

                const student = await User.findOne({
                    usn: cleanUsn,
                    instituteId: instObjId,
                    role: 'student',
                });

                if (!student) {
                    errors.push(`USN ${cleanUsn}: Student not found in this institution.`);
                    continue;
                }

                const existing = await AcademicRecord.findOne({
                    studentId: student._id,
                    instituteId: instObjId,
                    semester: Number(semester),
                    academicYear: sanitizeString(academicYear),
                });

                if (existing) {
                    for (const sub of subjects) {
                        const subName = sanitizeString(sub.name);
                        const idx = existing.subjects.findIndex(s => s.name.toLowerCase() === subName.toLowerCase());
                        const attendancePresent = Number(sub.attendancePresent);
                        const attendanceTotal = Number(sub.attendanceTotal);

                        if (idx > -1) {
                            existing.subjects[idx].attendancePresent = attendancePresent;
                            existing.subjects[idx].attendanceTotal = attendanceTotal;
                        } else {
                            existing.subjects.push({
                                name: subName,
                                attendancePresent,
                                attendanceTotal,
                            });
                        }
                    }
                    existing.markModified('subjects');
                    await existing.save();
                } else {
                    await AcademicRecord.create({
                        studentId: student._id,
                        instituteId: instObjId,
                        semester: Number(semester),
                        academicYear: sanitizeString(academicYear),
                        subjects: subjects.map(s => ({
                            name: sanitizeString(s.name),
                            attendancePresent: Number(s.attendancePresent),
                            attendanceTotal: Number(s.attendanceTotal),
                        })),
                    });
                }
                updatedCount++;
            } catch (entryErr) {
                errors.push(`USN ${entry.usn}: ${entryErr.message}`);
            }
        }

        return NextResponse.json({
            message: `Attendance updated for ${updatedCount} student(s).`,
            count: updatedCount,
            errors,
        }, { status: 200 });

    } catch (err) {
        console.error('Upload Attendance Error:', err);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}
