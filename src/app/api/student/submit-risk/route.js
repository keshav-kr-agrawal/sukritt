import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import RiskProfile from '@/models/RiskProfile';
import AcademicRecord from '@/models/AcademicRecord';
import User from '@/models/User';
import mongoose from 'mongoose';
import { requireAuth } from '@/lib/auth';

const Q_RAW_MAX = 40;
const Q_SCALED_MAX = 50;

function scaleQScore(raw) {
    return Math.round(Math.min(Q_SCALED_MAX, (raw / Q_RAW_MAX) * Q_SCALED_MAX));
}

function academicPenalty(avgPct) {
    if (avgPct == null) return 0;
    const clamped = Math.max(0, Math.min(100, avgPct));
    if (clamped >= 75) return Math.round((1 - clamped / 100) * 10);
    return Math.round(10 + ((75 - clamped) / 75) * 15);
}

function attendancePenalty(avgPct) {
    if (avgPct == null) return 0;
    const clamped = Math.max(0, Math.min(100, avgPct));
    if (clamped >= 75) return Math.round((1 - clamped / 100) * 10);
    return Math.round(10 + ((75 - clamped) / 75) * 15);
}

function calcRiskLevel(score, crisisFlag) {
    if (crisisFlag)   return 'Crisis';
    if (score <= 25)  return 'Low';
    if (score <= 55)  return 'Moderate';
    if (score <= 75)  return 'High';
    return 'Crisis';
}

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['student']);
    if (error) return error;

    await dbConnect();

    try {
        const body = await req.json();
        const { answers } = body;

        if (!Array.isArray(answers) || answers.length === 0) {
            return NextResponse.json({ message: 'Valid answers array is required.' }, { status: 400 });
        }

        const studentId = auth.userId;
        const studentObjId = new mongoose.Types.ObjectId(studentId);

        const student = await User.findById(studentObjId).lean();
        if (!student) {
            return NextResponse.json({ message: 'Student account not found.' }, { status: 404 });
        }

        // 1. Questionnaire score (scaled 0–50)
        const crisisAnswer = answers.find(a => a.questionId === 10);
        const crisisFlag = crisisAnswer ? (crisisAnswer.score >= 3) : false;

        const rawQScore = answers.reduce((sum, a) => sum + Math.min(4, Math.max(0, Number(a.score) || 0)), 0);
        const questionnaireScore = scaleQScore(rawQScore);

        // 2. Academic penalty (0–25)
        const acadRecords = await AcademicRecord.find({
            studentId: studentObjId
        }).lean();

        let allMarksPcts = [], allAttPcts = [];
        for (const rec of acadRecords) {
            for (const sub of (rec.subjects || [])) {
                if (sub.marksObtained != null && sub.maxMarks) {
                    allMarksPcts.push((sub.marksObtained / sub.maxMarks) * 100);
                }
                if (sub.attendancePresent != null && sub.attendanceTotal) {
                    allAttPcts.push((sub.attendancePresent / sub.attendanceTotal) * 100);
                }
            }
        }

        const avgMarks = allMarksPcts.length
            ? allMarksPcts.reduce((a, b) => a + b, 0) / allMarksPcts.length
            : null;
        const avgAtt = allAttPcts.length
            ? allAttPcts.reduce((a, b) => a + b, 0) / allAttPcts.length
            : null;

        const academicScore  = academicPenalty(avgMarks);
        const attendanceScore = attendancePenalty(avgAtt);

        const rawTotal = questionnaireScore + academicScore + attendanceScore;

        const totalRiskScore = Math.min(100,
            crisisFlag ? Math.max(76, rawTotal) : rawTotal
        );

        const riskLevel = calcRiskLevel(totalRiskScore, crisisFlag);

        // 3. Upsert risk profile
        const profile = await RiskProfile.findOneAndUpdate(
            { studentId: studentObjId },
            {
                studentId: studentObjId,
                instituteId: student.instituteId || new mongoose.Types.ObjectId(auth.instituteId),
                questionnaireAnswers: answers,
                questionnaireScore,
                academicScore,
                attendanceScore,
                totalRiskScore,
                riskLevel,
                crisisFlag,
                completedAt: new Date(),
                lastRecalculated: new Date(),
            },
            { upsert: true, new: true }
        );

        return NextResponse.json({ profile }, { status: 200 });

    } catch (err) {
        console.error('Submit Risk Error:', err);
        return NextResponse.json({ message: 'Server error.' }, { status: 500 });
    }
}
