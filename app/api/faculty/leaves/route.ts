import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { leaveRequestSchema } from "@/lib/validations/forms";
import { requireRole } from "@/lib/auth-guard";


export async function POST(req: NextRequest) {
    try {
        const { session, error } = await requireRole("FACULTY", "HOD", "TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Unauthorised" }, { status: 403 })
        }

        const facultyId = session.user.profileId

        let body: unknown

        try {
            body = await req.json()
        } catch (error) {
            return NextResponse.json({ error: "Invalid Json Body" }, { status: 400 })
        }

        const parsed = leaveRequestSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid Input" }, { status: 400 })
        }

        if (session.user.role !== "HOD") {
            const leave = await prisma.leaveRequest.create({
                data: {
                    userId: session.user.id,
                    leaveType: parsed.data?.leaveType,
                    startDate: new Date(parsed.data.startDate),
                    endDate: new Date(parsed.data.endDate),
                    reason: parsed.data.reason,
                    status: "PENDING_HOD"
                }
            })

            return NextResponse.json({ data: leave }, { status: 201 })
        }


        const updatedLeave = await prisma.$transaction(async (tx) => {


            const createdLeave = await tx.leaveRequest.create({
                data: {
                    userId: session.user.id,
                    leaveType: parsed.data?.leaveType,
                    startDate: new Date(parsed.data.startDate),
                    endDate: new Date(parsed.data.endDate),
                    reason: parsed.data.reason,
                    status: "APPROVED"
                }
            })

            await tx.approval.create({
                data: {
                    leaveRequestId: createdLeave.id,
                    approverUserId: session.user.id,
                    stage: "HOD",
                    action: "APPROVE",
                    remarks: "Auto-approved (HOD)",

                }
            })

            const current = new Date(Date.UTC(
                createdLeave.startDate.getUTCFullYear(),
                createdLeave.startDate.getUTCMonth(),
                createdLeave.startDate.getUTCDate()
            ));
            const end = new Date(Date.UTC(
                createdLeave.endDate.getUTCFullYear(),
                createdLeave.endDate.getUTCMonth(),
                createdLeave.endDate.getUTCDate()
            ));

            while (current <= end) {
                const day = new Date(current);
                await tx.facultyDailyAttendance.upsert({
                    where: {
                        facultyId_date: { facultyId, date: day },
                    },
                    update: {
                        status: "APPROVED_LEAVE",
                        approvedById: session.user.id,
                        remarks: "Auto-approved (HOD)",
                    },
                    create: {
                        facultyId,
                        date: day,
                        status: "APPROVED_LEAVE",
                        approvedById: session.user.id,
                        remarks: "Auto-approved (HOD)",
                    },
                });
                current.setUTCDate(current.getUTCDate() + 1);
            }

            return createdLeave;

        })

        return NextResponse.json({ data: updatedLeave }, { status: 201 })



    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }

}

export async function GET(req: NextRequest) {
    const { session, error } = await requireRole("FACULTY", "HOD", "TG")
    if (error) return error

    try {
        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const leave = await prisma.leaveRequest.findMany({
            where: { userId: session.user.id },
            include: {
                approvals: {
                    select: {
                        id: true,
                        stage: true,
                        remarks: true,
                        action: true,
                        createdAt: true,
                        approver: {
                            select: {
                                name: true
                            }
                        }

                    },
                    orderBy: { id: "asc" }
                },

            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: limit + 1, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
        })

        const hasMore = limit < leave.length;
        const data = hasMore ? leave.slice(0, limit) : leave;
        const nextCursor = hasMore ? data[data.length - 1].id : null;

        return NextResponse.json({ hasMore, data, nextCursor }, { status: 200 })
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }

}