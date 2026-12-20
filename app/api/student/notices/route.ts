import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";


export async function GET(req: NextRequest) {
    try {
        const {session, error} = await requireRole("STUDENT")
        if(error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile not found"}, {status: 403})
        }

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const notifications = await prisma.notification.findMany({
            where: {userId: session.user.id},
            orderBy: [{createdAt: "desc"}, {id: "desc"}],
            take: limit +1, ...(cursor ? {cursor : {id: cursor}, skip: 1}: {})
        })

        const hasMore = notifications.length > limit
        const data = hasMore ? notifications.slice(0, limit) : notifications
        const nextCursor = hasMore ? data[data.length-1].id : null

        return NextResponse.json({hasMore, data, nextCursor}, {status: 200})
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}