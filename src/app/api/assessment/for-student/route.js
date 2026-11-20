import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Assessment from '@/models/Assessment';
import CrisisAlert, { shouldRevealIdentityForCrisis } from '@/models/CrisisAlert';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
    // 1. Authorize: Psychologist only
    const { auth, error } = requireAuth(req, ['psychologist']);
    if (error) return error;

    try {
        const { searchParams } = new URL(req.url);
        const studentId = searchParams.get('studentId');

        if (!studentId) {
            return NextResponse.json({ error: 'studentId query parameter is required.' }, { status: 400 });
        }

        await dbConnect();

        // 2. Locate student & verify institute tenant match
        const student = await User.findById(studentId).lean();
        if (!student || student.role !== 'student') {
            return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
        }

        if (student.instituteId?.toString() !== auth.instituteId?.toString()) {
            return NextResponse.json({ error: 'Access denied: Student belongs to another institution.' }, { status: 403 });
        }

        // 3. Verify sharing consent OR emergency crisis exception
        const consentGranted = Boolean(student.consent?.shareWithCounselor);

        // Check if there is an active crisis alert for this student
        const activeCrisisAlert = await CrisisAlert.findOne({
            userId: studentId,
            instituteId: auth.instituteId,
            status: { $in: ['open', 'acknowledged'] }
        }).lean();

        const crisisOverride = activeCrisisAlert ? shouldRevealIdentityForCrisis(activeCrisisAlert, auth) : false;

        if (!consentGranted && !crisisOverride) {
            return NextResponse.json({
                error: 'Student has opted out of sharing assessment history with counseling staff, and no active crisis alert is open.',
                consentOptOut: true
            }, { status: 403 });
        }

        // 4. Retrieve assessment records
        const history = await Assessment.find({ userId: studentId })
            .sort({ createdAt: 1 })
            .lean();

        // 5. Audit log this clinical access
        logAudit(auth, 'VIEW_STUDENT_ASSESSMENTS', { targetType: 'User', targetId: studentId }, req);

        return NextResponse.json({
            history,
            student: {
                _id: student._id,
                name: student.name,
                usn: student.usn,
                email: student.email,
                consent: student.consent
            },
            crisisOverrideActive: Boolean(!consentGranted && crisisOverride)
        }, { status: 200 });

    } catch (err) {
        console.error('Assessment For Student Error:', err);
        return NextResponse.json({ error: 'Failed to retrieve student assessment data.' }, { status: 500 });
    }
}
