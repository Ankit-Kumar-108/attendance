import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma"
import { leaveRequestSchema } from "@/lib/validations/forms";
import { requireRole } from "@/lib/auth-guard";

export async function POST(req: NextRequest) {
    try {
        const {session, error} = await requireRole("STUDENT")
        if (error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Unauthorised"}, {status: 403})     
        }
        
        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
        }
        const parsed = leaveRequestSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json({ error: "Validation Failed", details: parsed.error.flatten().fieldErrors }, { status: 400 })
        }

        const leave = await prisma.leaveRequest.create({
            data: {
                userId: session.user.id,
                leaveType: parsed.data.leaveType,
                startDate: new Date(parsed.data.startDate),
                endDate: new Date(parsed.data.endDate),
                reason: parsed.data.reason,
                status: "PENDING_TG"
            }
        })
        return NextResponse.json(
            { data: leave },
            { status: 201 }
        )
    } catch (error) {
        console.error("Create Leave Error", error)
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        )
    }
}

export async function GET(req: NextRequest) {
    try {

        const {session, error} = await requireRole("STUDENT")
        if(error) return error

         const cursor = req.nextUrl.searchParams.get("cursor")
         const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50)

        const leaves = await prisma.leaveRequest.findMany({
            where: { userId: session.user.id },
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
            },
            orderBy:[ { createdAt: "desc" }, {id: "desc"}],
            take: limit + 1, ...(cursor? {cursor: {id: cursor}, skip: 1} : {})
        })

        const hasMore = leaves.length > limit
        const data = hasMore ? leaves.slice(0, limit) : leaves
        const nextCursor = hasMore ? data[data.length - 1].id : null

        return NextResponse.json({ data, hasMore, nextCursor }, { status: 200 })
    } catch (error) {
        console.error("Fetch Leave Error", error)
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        )
    }
}

