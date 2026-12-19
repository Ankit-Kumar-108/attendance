import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";
import { AttendanceStatus, FacultyAttendanceStatus } from "@/generated/prisma/enums";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { session, error } = await requireRole("HOD")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not found" }, { status: 403 })
        }

        const { id } = await params

        let body: unknown

        try {
            body = await _req.json()
        } catch (error) {
            return NextResponse.json({ error: "Invalid Json Body" }, { status: 400 })
        }

        const parsed = approvalSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json({ error: "Validation Failed", details: parsed.error?.flatten().fieldErrors }, { status: 400 })
        }

        const correctionRequest = await prisma.correctionRequest.findUnique({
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

        if (!correctionRequest) {
            return NextResponse.json({ error: "correctionRequest Not Found" }, { status: 404 })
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

        const applicantId = correctionRequest.user.facultyProfile?.departmentId ?? correctionRequest.user.studentProfile?.academicYear.departmentId

        if (hodProfile.departmentId !== applicantId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        if (correctionRequest?.status !== "PENDING") {
            return NextResponse.json({ error: "correctionRequest already cancelled" }, { status: 400 })
        }

        const nextStage = parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED"

        const updatedcorrectionRequest = await prisma.$transaction(async (tx) => {
            await tx.approval.create({
                data: {
                    correctionRequestId: id,
                    approverUserId: session.user.id,
                    stage: "HOD",
                    action: parsed.data.action,
                    remarks: parsed.data.remarks,
                }
            })

            const updated = await tx.correctionRequest.update({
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
                const day = new Date(Date.UTC(
                    correctionRequest.targetDate.getUTCFullYear(),
                    correctionRequest.targetDate.getUTCMonth(),
                    correctionRequest.targetDate.getUTCDate()
                ))

                const facultyId = correctionRequest.user.facultyProfile?.id
                const studentProfileId = correctionRequest.user.studentProfile?.id

                if (facultyId) {
                    await tx.facultyDailyAttendance.upsert({
                        where: {
                            facultyId_date: { facultyId, date: day },
                        },
                        update: {
                            status: correctionRequest.requestedStatus as FacultyAttendanceStatus,
                            approvedById: session.user.id,
                            remarks: "Approved by HOD",
                        },
                        create: {
                            facultyId,
                            date: day,
                            status: correctionRequest.requestedStatus as FacultyAttendanceStatus,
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
                            status: correctionRequest.requestedStatus as AttendanceStatus,
                            markedById: session.user.id,
                            markedAt: new Date(),
                            remarks: "Approved by HOD",
                        },
                        create: {
                            studentProfileId,
                            date: day,
                            status: correctionRequest.requestedStatus as AttendanceStatus,
                            markedById: session.user.id,
                            markedAt: new Date(),
                            remarks: "Approved by HOD",
                        },
                    })
                }
            }
            return updated
        })

        return NextResponse.json({ data: updatedcorrectionRequest }, { status: 200 })

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}