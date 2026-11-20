import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { requireAuth } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function POST(req) {
    const { auth, error } = requireAuth(req, ['institute']);
    if (error) return error;

    try {
        const body = await req.json().catch(() => ({}));
        const { staffId } = body;

        if (!isValidObjectId(staffId)) {
            return NextResponse.json({ message: "Valid staff ID is required." }, { status: 400 });
        }

        await dbConnect();

        // Ensure staff belongs to the authenticated institute
        const staff = await User.findOne({
            _id: staffId,
            instituteId: auth.userId,
            role: { $in: ['teacher', 'psychologist'] }
        });

        if (!staff) {
            return NextResponse.json({ message: "Staff member not found in your institution." }, { status: 404 });
        }

        await User.findByIdAndDelete(staffId);

        logAudit(auth, 'DELETE_STAFF', { targetType: 'User', targetId: String(staffId) }, req);

        return NextResponse.json({ message: "Staff member deleted successfully." }, { status: 200 });

    } catch (error) {
        console.error("DELETE STAFF ERROR:", error);
        return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
    }
}