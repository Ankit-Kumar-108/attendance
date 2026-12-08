import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";


export async function PATCH(_req: NextRequest, {params}:{ params: Promise<{id:string}>}) {
    try {
        const {session, error} = await requireRole("TG", "FACULTY", "HOD")
        if (error) return error
    
        const {id} = await  params
    
        const leave = await prisma.leaveRequest.findUnique({
            where: {id}
        })
    
        if (!leave) {
            return NextResponse.json({error: "Leave Request Not Found!"}, {status: 404})
        }
    
        if (leave.userId !== session.user.id) {
            return NextResponse.json({error: "Forbidden"}, {status: 403})
        }
    
        if (leave.status !== "PENDING_HOD"){
            return NextResponse.json({error: "only pending leave requests can be cancelled"}, {status: 400})
        }
        
        const cancelLeave = await prisma.leaveRequest.update({
            where: {id},
            data: {
                status: "CANCELLED"
            }
        })

        return NextResponse.json({data: cancelLeave}, {status: 200})
    } catch (error) {
        console.error("Error cancelling faculty leave", error)
        return NextResponse.json({error:"internal server error"}, {status: 500})
    }
}
