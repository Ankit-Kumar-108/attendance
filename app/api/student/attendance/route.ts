import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
    try {
        const { session, error } = await requireRole("STUDENT")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not found!" }, { status: 403 })
        }

        const student = await prisma.studentDailyAttendance.findMany({
            where: {
                studentProfileId: session.user.profileId
            },
            orderBy: { date: "desc" }
        })

        const totalDays = student.length

        const exemptedDays = student.filter(
            (d) => d.status === "EXEMPTED" || d.status === "APPROVED_LEAVE"
        ).length;

        const presentDays = student.filter(
            (d) => d.status === "PRESENT" || d.status === "LATE"
        ).length;

        const eligibleDays = totalDays - exemptedDays;
        const attendancePercentage =
            eligibleDays > 0 ? Number(((presentDays / eligibleDays) * 100).toFixed(1)) : 0;



        return NextResponse.json({ data: student, stats: { totalDays, exemptedDays, presentDays, eligibleDays, attendancePercentage } }, { status: 200 })
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}