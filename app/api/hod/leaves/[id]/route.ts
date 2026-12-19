import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { session, error } = await requireRole("HOD")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Unauthorised" }, { status: 401 })
        }

        const { id } = await params

        let body: unknown

        try {
            body = await _req.json()
        } catch (error) {
            return NextResponse.json({ error: "Invalid Json Data" }, { status: 400 })
        }

        const parsed = approvalSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: "Validation Failed", details: parsed.error.flatten().fieldErrors }, { status: 400 })
        }

        const leave = await prisma.leaveRequest.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        facultyProfile: {
                            select: {
                                id: true,
                                departmentId: true,

                            }
                        },
                        studentProfile: {
                            select: {
                                id: true,
                                academicYear: {
                                    select: {
                                        departmentId: true
                                    }
                                }
                            }
                        }
                    }
                },

            }
        })

        if (!leave) {
            return NextResponse.json({error: "Leave Not Found"}, {status: 404})
        }

        const hodProfile = await prisma.facultyProfile.findUnique({
            where: { id: session.user.profileId },
            select: {
                departmentId: true
            }
        })

        if (!hodProfile) {
            return NextResponse.json({ error: "Profile not Found!" }, { status: 403 })
        }

        const applicantId = leave?.user.facultyProfile?.departmentId ?? leave?.user.studentProfile?.academicYear.departmentId

        if (hodProfile.departmentId !== applicantId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        if (leave?.status !== "PENDING_HOD" && leave?.status !== "PENDING_TG") {
            return NextResponse.json({ error: "Leave already cancelled" }, { status: 400 })
        }

        const nextStage = parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED"

        const updatedLeave = await prisma.$transaction(async (tx) => {
            await tx.approval.create({
                data: {
                    leaveRequestId: id,
                    approverUserId: session.user.id,
                    stage: "HOD",
                    action: parsed.data.action,
                    remarks: parsed.data.remarks,
                }
            })

            const updated = await tx.leaveRequest.update({
                where: { id },
                data: { status: nextStage },
                include: {
                    approvals: {
                        select: {
                            id: true,
                            stage: true,
                            action: true,
                            remarks: true,
                            createdAt: true,
                            approver: {
                                select: {
                                    name: true
                                }
                            }
                        },
                        orderBy: { id: "asc" }
                    }
                }
            })

            if (nextStage === "APPROVED") {
                const current = new Date(Date.UTC(
                    leave.startDate.getUTCFullYear(),
                    leave.startDate.getUTCMonth(),
                    leave.startDate.getUTCDate()
                ))

                const end = new Date(Date.UTC(
                    leave.endDate.getUTCFullYear(),
                    leave.endDate.getUTCMonth(),
                    leave.endDate.getUTCDate()
                ))

                const facultyId = leave.user.facultyProfile?.id
                const studentProfileId = leave.user.studentProfile?.id

                while (end >= current) {
                    const day = new Date(current)

                    if (facultyId) {
                        await tx.facultyDailyAttendance.upsert({
                            where: {
                                facultyId_date: { facultyId, date: day },
                            },
                            update: {
                                status: "APPROVED_LEAVE",
                                approvedById: session.user.id,
                                remarks: "Approved by HOD",
                            },
                            create: {
                                facultyId,
                                date: day,
                                status: "APPROVED_LEAVE",
                                approvedById: session.user.id,
                                remarks: "Approved by HOD",
                            },
                        })
                    } else if (studentProfileId) {
                        await tx.studentDailyAttendance.upsert({
                            where: {
                                studentProfileId_date: { studentProfileId, date: day },
                            },
                            update: {
                                status: "APPROVED_LEAVE",
                                markedById: session.user.id,
                                markedAt: new Date(),
                                remarks: "Approved by HOD",
                            },
                            create: {
                                studentProfileId,
                                date: day,
                                status: "APPROVED_LEAVE",
                                markedById: session.user.id,
                                markedAt: new Date(),
                                remarks: "Approved by HOD",
                            },
                        })
                    }

                    current.setUTCDate(current.getUTCDate() + 1)
                }
            }
            return updated
        })

        return NextResponse.json({data: updatedLeave}, {status: 200})

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}