import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";
import { AttendanceStatus } from "@/generated/prisma/enums";


export async function POST(req: NextRequest, {params}: {params: Promise <{id: string}>}) {
    try {
        const {session, error} = await requireRole("TG")
        if(error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile not found"}, {status: 403})
        }

        const {id} = await params

        let body: unknown
        try {
            body = await req.json()
        } catch (error) {
            return NextResponse.json({error: "Invalid Json body"}, {status: 400})
        }

        const parsed = approvalSchema.safeParse(body)
        if(!parsed.success) {
            return NextResponse.json({error: "Validation Failed", details: parsed.error.flatten().fieldErrors}, {status: 400})
        }

        const correctionRequest = await prisma.correctionRequest.findUnique({
            where: {id},
            include: {
                user: {
                    select: {
                        studentProfile: {
                            select: {
                                batchId: true,
                                id: true
                            }
                        }
                    }
                }
            }
        })

        if(!correctionRequest) {
            return NextResponse.json({error: "Correction request not found!"}, {status: 404})
        }

        if(correctionRequest?.status !== "PENDING" ) {
            return NextResponse.json({error: "No pending correction request"}, {status: 400})
        }

        const batchIds = correctionRequest.user.studentProfile?.batchId
        const ids = correctionRequest.user.studentProfile?.id

        if(!batchIds || !ids) {
            return NextResponse.json({error: "You are unauthorised"}, {status: 403})
        }

        const tg = await prisma.tGAssignment.findFirst({
            where: {
                facultyId: session.user.profileId,
                batchId: batchIds,
                isActive: true

            }
        })

        if(!tg) {
            return NextResponse.json({error: "You are unauthorised"}, {status: 403})
        }

        const nextStage = parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED"

        const updatedCorrection = await prisma.$transaction(async(tx) => {
            await tx.approval.create({
                data: {
                    correctionRequestId: id,
                    approverUserId: session.user.id,
                    action: parsed.data.action,
                    stage: "TG",
                    remarks: parsed.data.remarks
                }
            })

            const updated = await tx.correctionRequest.update({
                where: {id},
                data: {status: nextStage},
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
                        orderBy: {id: "asc"}
                    },
                }
            })

            if(nextStage === "APPROVED") {
                const day = new Date(Date.UTC(
                    correctionRequest.targetDate.getUTCFullYear(),
                    correctionRequest.targetDate.getUTCMonth(),
                    correctionRequest.targetDate.getUTCDate()
            ))
                await tx.studentDailyAttendance.upsert({
                    where: {
                        studentProfileId_date: {
                            studentProfileId: ids,
                            date: day
                        },
                    },
                    update: {
                        status: correctionRequest.requestedStatus as AttendanceStatus,
                        markedById: session.user.id,
                        markedAt: new Date(),
                        remarks: "Correction Approved by TG"
                    },
                    create: {
                        studentProfileId: ids,
                        date: day,
                        status: correctionRequest.requestedStatus as AttendanceStatus,
                        markedById: session.user.id,
                        markedAt: new Date(),
                        remarks: "Correction Approved by TG"
                    }
                })
            }
            return updated
        })
        return NextResponse.json({data: updatedCorrection}, {status: 200})
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}