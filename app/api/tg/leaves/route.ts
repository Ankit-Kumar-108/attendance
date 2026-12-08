import { NextResponse, NextRequest} from "next/server";
import { requireRole } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json(
                {error: "Faculty Profile not Found!"},
                {status: 403}
            )
        }

        const res = await prisma.tGAssignment.findMany({
            where: {
                facultyId: session.user.profileId,
                isActive: true,
            },
            select: {
                batchId: true
            }
        })
        const batchIds = res.map((batch) => batch.batchId)

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const leaves = await prisma.leaveRequest.findMany({
            where: {
                user: {
                    role: "STUDENT",
                    studentProfile: {
                        batchId: { in: batchIds }
                    },
                }
            },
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
                user: {
                    select: {
                        name: true,
                        studentProfile: {
                            select: {
                                enrollmentNo: true,
                                rollNo: true,
                            }
                        }
                    }
                }
            },
            orderBy: [{createdAt: "desc"}, {id: "desc"}],
            take: limit + 1, ...(cursor? {cursor: {id: cursor}, skip: 1} : {})
        })

        const hasMore = leaves.length > limit
        const data = hasMore ? leaves.slice(0, limit) : leaves
        const nextCursor = hasMore ? data[data.length -1].id : null

        return NextResponse.json({ hasMore, data, nextCursor }, { status: 200 })
    } catch (error) {
        console.error("TG fetch error ", error)
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        )
    }
}