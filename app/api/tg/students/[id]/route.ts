import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile Not Found" }, { status: 403 })
        }

        const { id } = await params;

        const student = await prisma.studentProfile.findUnique({
            where: { id },
            select: {
                id: true,
                enrollmentNo: true,
                rollNo: true,
                batchId: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                        avatarUrl: true,
                    },
                },
                batch: {
                    select: {
                        name: true
                    }
                },
                section: {
                    select: {
                        name: true
                    }
                },
                academicYear: {
                    select: {
                        name: true,
                        year: true
                    }
                },
                dailyAttendance: {
                    select: {
                        id: true,
                        date: true,
                        status: true,
                        remarks: true,
                        markedAt: true,
                    },
                    orderBy: { date: "desc" }
                },

            },

        })

        if (!student) {
            return NextResponse.json({ error: "Student not found" }, { status: 404 })
        }

        const tg = await prisma.tGAssignment.findFirst({
            where: {
                facultyId: session.user.profileId,
                batchId: student.batchId,
                isActive: true
            },

        })

        if (!tg) {
            return NextResponse.json({ error: "Unauthorised" }, { status: 403 })
        }

        const totalDays = student.dailyAttendance.length

        const exemptedDays = student.dailyAttendance.filter(
            (d) => d.status === "EXEMPTED" || d.status === "APPROVED_LEAVE"
        ).length;

        const presentDays = student.dailyAttendance.filter(
            (d) => d.status === "PRESENT" || d.status === "LATE"
        ).length;

        const attendancePercentage = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(1)) : 0



        return NextResponse.json({ data: {...student, stats: {totalDays, exemptedDays, presentDays, attendancePercentage }} }, { status: 200 })

    } catch (error) {
        console.log("Internal Server Error", error)
        return NextResponse.json({ error: "Internal server Error" }, { status: 500 })
    }
}