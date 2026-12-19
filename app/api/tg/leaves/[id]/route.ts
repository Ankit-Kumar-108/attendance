import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";

export async function POST(_req: NextRequest, {params}: {params: Promise<{ id: string}>}) {
    try {
        const {session, error} = await requireRole("TG")
        if (error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Faculty not found"}, {status: 403})
        }

        const { id } = await params;

        let body: unknown;
        try {
            body = await _req.json();
        } catch {
           return NextResponse.json({error: "Invalid json body"}, {status: 400}) 
        }

        const parsed = approvalSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json({error: "Validation Failed", details: parsed.error.flatten().fieldErrors }, {status: 400})
        }

        const leave = await prisma.leaveRequest.findUnique({
            where: { id },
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

        if (!leave ) {
            return NextResponse.json({error: "Leave request not found"}, {status: 404})
        }

        const batchId = leave.user.studentProfile?.batchId
        const studentProfileId = leave.user.studentProfile?.id

        if(!batchId || !studentProfileId) {
            return NextResponse.json({error: "You are unauthorised"}, {status: 403})
        }

        const tg = await prisma.tGAssignment.findFirst({
            where: {
                facultyId: session.user.profileId,
                batchId: batchId,
                isActive: true,
            }
        })

        if (!tg) {
            return NextResponse.json({error: "You are unauthorised"}, {status: 403})
        }

        if (leave.status !== "PENDING_TG") {
            return NextResponse.json({error: "Leave request is not pending for TG approval"}, {status: 400})
        }

        const nextStage = parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED"
        const updateLeave = await prisma.$transaction( async(tx) => {
            await tx.approval.create({
                data: {
                    leaveRequestId: id,
                    approverUserId: session.user.id,
                    action: parsed.data.action,
                    stage: "TG",
                    remarks: parsed.data.remarks,
                }
            })

            const updated = await tx.leaveRequest.update({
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

                while (end >= current) {
                    const day = new Date(current)
                    await tx.studentDailyAttendance.upsert({
                        where: {
                            studentProfileId_date: {
                                studentProfileId,
                                date: day
                            },
                        },
                        update: {
                            status: "APPROVED_LEAVE",
                            markedById: session.user.id,
                            markedAt: new Date(),
                            remarks: "Approved Leave"
                        },
                        create: {
                            studentProfileId,
                            date: day,
                            status: "APPROVED_LEAVE",
                            markedById: session.user.id,
                            markedAt: new Date(),
                            remarks: "Approved Leave"
                        },
                    })
                    current.setUTCDate(current.getUTCDate() +1)
                }
            }
            return updated
        })

        return NextResponse.json({data:updateLeave}, {status: 200})
        
    } catch (error) {
        console.error("Error Approving/ Rejecting", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}