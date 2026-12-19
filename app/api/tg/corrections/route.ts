import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
    try {
        const { session, error } = await requireRole("TG")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not found" }, { status: 403 })
        }

        const tg = await prisma.tGAssignment.findMany({
            where: { facultyId: session.user.profileId, isActive: true },
            select: {
                batchId: true
            },
        })

        const batchIds = tg.map((batch) => batch.batchId)

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const correction = await prisma.correctionRequest.findMany({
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
                    orderBy: { id: "asc" }
                },
                user: {
                    select: {
                        name: true,
                        studentProfile: {
                           select: { enrollmentNo: true, rollNo: true, batch: { select: { name: true } }, section: { select: { name: true } }, academicYear: { select: { name: true, year: true, department: { select: { name: true } } } } }
                        },
                        email: true,
                        phone: true,
                        avatarUrl: true,
                        role: true,
                    }
                }
            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: limit + 1, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
        })

        const hasMore = correction.length > limit
        const data = hasMore ? correction.slice(0, limit) : correction
        const nextCursor = hasMore ? data[data.length - 1].id : null

        return NextResponse.json({ hasMore, data, nextCursor }, { status: 200 })

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({ error: "Internal Server error" }, { status: 500 })
    }
}