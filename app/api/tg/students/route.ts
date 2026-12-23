import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(request: NextRequest) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not Found" }, { status: 403 })
        }

        const batchIds = await prisma.tGAssignment.findMany({
            where: {
                facultyId: session.user.profileId,
                isActive: true
            },
            select: {
                batchId: true
            }

        })

        const assignedBatchIds = batchIds.map((ids) => ids.batchId)

        const cursor = request.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(request.nextUrl.searchParams.get("limit")) || 10, 50))

        const students = await prisma.studentProfile.findMany({
            where: {
                batchId: { in: assignedBatchIds },

            },
            select: {
                id: true,
                enrollmentNo: true,
                rollNo: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                        avatarUrl: true,
                    }
                },
                batch: {
                    select: {
                        name: true,
                    }
                },
                academicYear: {
                    select: {
                        name: true,
                        year: true,
                    }
                },
                dailyAttendance: {
                    select: {
                        date: true,
                        status: true,
                    },
                    orderBy: { date: "desc" }
                }

            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: limit + 1, ...cursor ? { cursor: { id: cursor }, skip: 1 } : null
        })

        const PRESENT_STATUSES = new Set(["PRESENT", "LATE", "APPROVED_LEAVE", "EXEMPTED"]);
        const now = new Date();
        const todayKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;

        const hasMore = students.length > limit;
        const sliced = hasMore ? students.slice(0, limit) : students;
        const nextCursor = hasMore ? sliced[sliced.length - 1].id : null;

        const data = sliced.map((student) => {
            const totalDays = student.dailyAttendance.length;
            const presentDays = student.dailyAttendance.filter((d) =>
                PRESENT_STATUSES.has(d.status)
            ).length;
            const attendancePercentage =
                totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(1)) : 0;

            const todayRecord = student.dailyAttendance.find((d) => {
                const key = `${d.date.getUTCFullYear()}-${d.date.getUTCMonth()}-${d.date.getUTCDate()}`;
                return key === todayKey;
            });

            return {
                id: student.id,
                enrollmentNo: student.enrollmentNo,
                rollNo: student.rollNo,
                name: student.user.name,
                email: student.user.email,
                phone: student.user.phone,
                avatarUrl: student.user.avatarUrl,
                batch: student.batch.name,
                academicYear: student.academicYear.name,
                totalDays,
                presentDays,
                attendancePercentage,
                todayStatus: todayRecord?.status ?? "ABSENT",
                lastRecordedDate: student.dailyAttendance[0]?.date ?? null,
            };
        });

        return NextResponse.json({ hasMore, data, nextCursor }, { status: 200 });

    } catch (error) {
        console.log("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}