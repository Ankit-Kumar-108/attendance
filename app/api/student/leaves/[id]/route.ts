import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { session, error } = await requireRole("STUDENT")
        if (error) return error
        const { id } = await params

        const leaves = await prisma.leaveRequest.findUnique({
            where: { id }
        })
        if (!leaves) {
            
            return NextResponse.json({ error: "Leave Request not Found" }, { status: 404 })
        } 

        if (leaves.userId !== session.user.id) {
            return NextResponse.json({error: "Forbidden"}, {status: 403})
        }

        if (leaves.status !== "PENDING_TG") {
            return NextResponse.json({ error: "only pending leave requests can be cancelled" }, { status: 400 })
        }

        const updatedLeave = await prisma.leaveRequest.update({
            where: { id },
            data: {
                status: "CANCELLED"
            }
        })
        return NextResponse.json({data: updatedLeave}, {status: 200})

    } catch (error) {
        console.error("Error Cancelling Leave", error)
        return NextResponse.json({ error: "Error Cancelling Leave" }, { status: 500 })
    }
}