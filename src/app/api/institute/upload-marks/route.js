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
        // entries: [{ usn, subjects: [{ name, marksObtained, maxMarks }] }]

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

                // Find the student in this institution
                const student = await User.findOne({
                    usn: cleanUsn,
                    instituteId: instObjId,
                    role: 'student',
                });

                if (!student) {
                    errors.push(`USN ${cleanUsn}: Student not found in this institution.`);
                    continue;
                }

                // Upsert academic record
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
                        const marksObtained = Number(sub.marksObtained);
                        const maxMarks = sub.maxMarks ? Number(sub.maxMarks) : (existing.subjects[idx]?.maxMarks ?? 100);

                        if (idx > -1) {
                            existing.subjects[idx].marksObtained = marksObtained;
                            existing.subjects[idx].maxMarks = maxMarks;
                        } else {
                            existing.subjects.push({
                                name: subName,
                                marksObtained,
                                maxMarks,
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
                            marksObtained: Number(s.marksObtained),
                            maxMarks: s.maxMarks ? Number(s.maxMarks) : 100,
                        })),
                    });
                }
                updatedCount++;
            } catch (entryErr) {
                errors.push(`USN ${entry.usn}: ${entryErr.message}`);
            }
        }

        return NextResponse.json({
            message: `Marks updated for ${updatedCount} student(s).`,
            count: updatedCount,
            errors,
        }, { status: 200 });

    } catch (err) {
        console.error('Upload Marks Error:', err);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}
