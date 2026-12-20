import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";



export async function PATCH(_req: NextRequest, {params}: {params: Promise<{id: string}>}) {
    try {
        const {session, error} = await requireRole("STUDENT")
        if(error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile not found"}, {status: 403})
        }

        const {id} = await params

        const notification = await prisma.notification.findUnique({
            where: {id}
        })

        if(!notification) {
            return NextResponse.json ({error: "Notice not Found!"}, {status: 404})
        }

        if (notification?.userId !== session.user.id) {
            return NextResponse.json({error: "Forbidden"}, {status: 403})
        }

        const update = await prisma.notification.update({
            where: {id},
            data: {
                isRead: true
            }
        })

        return NextResponse.json({data: update}, {status: 200})
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}
