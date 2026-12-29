import { requireRole } from "@/lib/auth-guard";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";


export async function GET(req: NextRequest) {
    try {
        const { session, error } = await requireRole("HOD")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile Not Found" }, { status: 403 })
        }

        const departmentIds = await prisma.facultyProfile.findUnique({
            where: { id: session.user.profileId },
            select: {
                departmentId: true,
            }
        })

        if (!departmentIds) {
            return NextResponse.json({ error: "Unauthorised" }, { status: 401 })
        }

        const academicYearId = req.nextUrl.searchParams.get("academicYearId") || undefined;
        const batchId = req.nextUrl.searchParams.get("batchId") || undefined;
        const cursor = req.nextUrl.searchParams.get("cursor");
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50));

        const now = new Date();
        const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

        // 2. Fetch academic years + batches for the dropdowns & cohort cards
        const academicYears = await prisma.academicYear.findMany({
            where: { departmentId: departmentIds.departmentId, isActive: true },
            select: {
                id: true,
                name: true,
                year: true,
                batches: { select: { id: true, name: true }, orderBy: { name: "asc" } },
                studentProfiles: {
                    select: {
                        id: true,
                        dailyAttendance: {
                            where: { date: todayUtc },
                            select: { status: true },
                        },
                    },
                },
            },
            orderBy: { name: "asc" },
        });

        const cohorts = academicYears.map((ay) => {
            const registered = ay.studentProfiles.length;
            const presentToday = ay.studentProfiles.filter((s) => {
                const st = s.dailyAttendance[0]?.status;
                return st === "PRESENT" || st === "LATE";
            }).length;
            const rate = registered > 0 ? Number(((presentToday / registered) * 100).toFixed(1)) : 0;
            return { id: ay.id, name: ay.name, registered, presentToday, rate };
        });

        // 3. Fetch paginated students (filtered by optional academicYearId & batchId)
        const students = await prisma.studentProfile.findMany({
            where: {
                academicYear: { departmentId: departmentIds.departmentId },
                ...(academicYearId ? { academicYearId } : {}),
                ...(batchId ? { batchId } : {}),
            },
            select: {
                id: true,
                enrollmentNo: true,
                rollNo: true,
                user: { select: { name: true, avatarUrl: true } },
                academicYear: { select: { id: true, name: true } },
                batch: { select: { id: true, name: true } },
                dailyAttendance: { select: { date: true, status: true }, orderBy: { date: "desc" } },
            },
            orderBy: [{ rollNo: "asc" }, { id: "asc" }],
            take: limit + 1,
            ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        });

        // 4. Slice + compute per-student stats (excluding EXEMPTED & APPROVED_LEAVE from denominator)
        const hasMore = students.length > limit;
        const sliced = hasMore ? students.slice(0, limit) : students;
        const nextCursor = hasMore ? sliced[sliced.length - 1].id : null;
        const todayKey = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;

        const data = sliced.map((s) => {
            const totalDays = s.dailyAttendance.length;
            const exemptedDays = s.dailyAttendance.filter(
                (d) => d.status === "EXEMPTED" || d.status === "APPROVED_LEAVE"
            ).length;
            const presentDays = s.dailyAttendance.filter(
                (d) => d.status === "PRESENT" || d.status === "LATE"
            ).length;
            const eligibleDays = totalDays - exemptedDays;
            const attendancePercentage =
                eligibleDays > 0 ? Number(((presentDays / eligibleDays) * 100).toFixed(1)) : 0;

            const todayRecord = s.dailyAttendance.find((d) => {
                const k = `${d.date.getUTCFullYear()}-${d.date.getUTCMonth()}-${d.date.getUTCDate()}`;
                return k === todayKey;
            });

            return {
                id: s.id,
                name: s.user.name,
                avatarUrl: s.user.avatarUrl,
                enrollmentNo: s.enrollmentNo,
                rollNo: s.rollNo,
                academicYear: s.academicYear,
                batch: s.batch,
                attendancePercentage,
                todayStatus: todayRecord?.status ?? "ABSENT",
                isDeficit: eligibleDays > 0 && attendancePercentage < 75,
            };
        });

        return NextResponse.json(
            {
                cohorts,
                academicYears: academicYears.map(({ id, name, year, batches }) => ({ id, name, year, batches })),
                data,
                hasMore,
                nextCursor,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server error" }, { status: 500 })
    }
}