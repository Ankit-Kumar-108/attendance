import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { correctionRequestSchema } from "@/lib/validations/forms";


export async function POST(req: NextRequest) {
    try {
        const {session, error} = await requireRole("STUDENT")
        if (error) return error
    
        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile not found!"}, {status: 403})
        }
    
        let body: unknown
    
        try {
            body = await req.json()
        } catch (error) {
            return NextResponse.json({error: "Invalid Json Body"}, {status: 400})
        }
    
        const parsed = correctionRequestSchema.safeParse(body)
    
        if(!parsed.success) {
            return NextResponse.json({error: "validation Failed", details: parsed.error.flatten().fieldErrors}, {status: 400})
        }
    
    
        const leaveCorrection = await prisma.correctionRequest.create({
            data: {
                userId: session.user.id,
                targetDate: new Date(parsed.data.targetDate),
                currentStatus: parsed.data.currentStatus,
                requestedStatus: parsed.data.requestedStatus,
                reason: parsed.data.reason,
                status: "PENDING"
            }
        })

        return NextResponse.json({data: leaveCorrection}, {status: 201})
        
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}


export async function GET(req: NextRequest) {
    
    try {
        const {session, error} = await requireRole("STUDENT")
        if(error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile Not Found!"}, {status: 403})
        }

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const correction = await prisma.correctionRequest.findMany({
            where: {userId: session.user.id},
            include: {
                approvals: {
                    include: {
                        approver: {
                            select: {
                                name: true
                            }
                        }
                    },
                    orderBy: {id: "asc"}
                },
            },
            orderBy: [{createdAt: "desc"}, {id: "desc"}],
            take: limit + 1, ...(cursor ? {cursor: {id: cursor}, skip: 1}: {})
        })

        const hasMore = correction.length > limit
        const data = hasMore ? correction.slice(0, limit) : correction
        const nextCursor = hasMore ? data[data.length-1].id : null

        return NextResponse.json({hasMore, data, nextCursor}, {status: 200})
        
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}