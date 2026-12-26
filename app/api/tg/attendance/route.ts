import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { bulkAttendanceSchema } from "@/lib/validations/forms";

export async function GET(req: NextRequest) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not Found!" }, { status: 403 })
        }
        const dateParams = req.nextUrl.searchParams.get("date")
        const now = new Date()

        const day = dateParams
            ? (new Date(`${dateParams}T00:00:00.000Z`))
            : (new Date(
                Date.UTC(now.getUTCFullYear(),
                    now.getUTCMonth(),
                    now.getUTCDate())
            ))

        const tg = await prisma.tGAssignment.findMany({
            where: {
                facultyId: session.user.profileId,
                isActive: true
            },
            select: {
                batchId: true
            }
        })

        if (tg.length === 0) {
            return NextResponse.json({data: [], date: day.toISOString().slice(0, 10) }, { status: 200 })
        }

        const batchIds = tg.map((id) => id.batchId)

        const students = await prisma.studentProfile.findMany({
            where: { batchId: { in: batchIds } },
            select: {
                id: true,
                enrollmentNo: true,
                rollNo: true,
                academicYearId: true,
                user: {
                    select: {
                        name: true,
                        avatarUrl: true
                    }
                },
                batch: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                dailyAttendance: {
                    where: {
                        date: day
                    },
                    select: {
                        status: true,
                        remarks: true
                    }
                }
            },
            orderBy: {rollNo: "asc"}
        })

        const data = students.map((student) => ({
            id: student.id,
            enrollmentNo: student.enrollmentNo,
            rollNo: student.rollNo,
            name: student.user.name,
            avatarUrl: student.user.avatarUrl,
            batch: student.batch,
            academicYearId: student.academicYearId,
            status: student.dailyAttendance[0]?.status ?? "ABSENT",
            remarks: student.dailyAttendance[0]?.remarks ?? "",
            isMarked: student.dailyAttendance.length > 0,
        }));

        return NextResponse.json({ data, date: day.toISOString().slice(0, 10) }, { status: 200 });

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}


export async function POST(req: NextRequest) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not Found!" }, { status: 403 })
        }

        let body: unknown;

        try {
            body = await req.json()
        } catch (error) {
            console.error("Failed to Parse Request Body")
            return NextResponse.json({ error: "Invalid Request Body Error" }, { status: 400 })
        }

        const parsed = bulkAttendanceSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json({ error: "Validation Failed", details: parsed.error.flatten().fieldErrors }, { status: 400 })
        }

        const tg = await prisma.tGAssignment.findMany({
            where: {
                facultyId: session.user.profileId,
                isActive: true
            },
            select: {
                batchId: true
            }
        })

        const batchIds = tg.map((id) => id.batchId)

        const requestedIds = [...new Set(parsed.data.records.map((id) =>
            id.studentProfileId
        ))]

        const allowedStudents = await prisma.studentProfile.findMany({
            where: {
                id: { in: requestedIds },
                batchId: { in: batchIds }
            },
            select: {
                id: true
            }
        })

        if (allowedStudents.length !== requestedIds.length) {
            return NextResponse.json({ error: "Forbidden: Students outside Assigned Batch" }, { status: 403 })
        }

        const day = new Date(`${parsed.data.date}T00:00:00.000Z`);

        await prisma.$transaction(async (tx) => {
            for (const record of parsed.data.records) {
                await tx.studentDailyAttendance.upsert({
                    where: {
                        studentProfileId_date: {
                            studentProfileId: record.studentProfileId,
                            date: day,
                        },
                    },
                    update: {
                        status: record.status,
                        markedById: session.user.id,
                        markedAt: new Date(),
                        remarks: record.remarks ?? null,
                    },
                    create: {
                        studentProfileId: record.studentProfileId,
                        date: day,
                        status: record.status,
                        markedById: session.user.id,
                        markedAt: new Date(),
                        remarks: record.remarks ?? null,
                    },
                });
            }
        });

        return NextResponse.json(
            { data: { count: parsed.data.records.length, date: parsed.data.date } },
            { status: 200 }
        );

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
