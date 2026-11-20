import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import AcademicRecord from "@/models/AcademicRecord";
import RiskProfile from "@/models/RiskProfile";
import { requireAuth } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        const body = await req.json().catch(() => ({}));
        const { studentId } = body;

        if (!isValidObjectId(studentId)) {
            return NextResponse.json({ message: "Valid student ID is required." }, { status: 400 });
        }

        await dbConnect();

        // Ensure student belongs to the authenticated institute
        const student = await User.findOne({ 
            _id: studentId, 
            instituteId: auth.userId, 
            role: 'student' 
        });

        if (!student) {
            return NextResponse.json({ message: "Student not found in your institution." }, { status: 404 });
        }

        await User.findByIdAndDelete(studentId);
        await AcademicRecord.deleteMany({ studentId });
        await RiskProfile.deleteMany({ studentId });

        logAudit(auth, 'DELETE_STUDENT', { targetType: 'User', targetId: String(studentId) }, req);

        return NextResponse.json({ message: "Student deleted successfully." }, { status: 200 });

    } catch (error) {
        console.error("DELETE STUDENT ERROR:", error);
        return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
    }
}
