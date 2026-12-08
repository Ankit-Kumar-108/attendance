import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";

export async function POST(_req: NextRequest, {params}: {params: Promise<{ id: string}>}) {
    try {
        const {session, error} = await requireRole("HOD")
        if (error) return error

        if(!session.user.profileId){
            return NextResponse.json({error: "Unauthorised"}, {status: 401})
        }

        const {id} = await params

        let body : unknown

        try {
            body = await _req.json()
        } catch (error) {
            return NextResponse.json({error: "Invalid Json Data"}, {status: 400})
        }

        const parsed = approvalSchema.safeParse(body)
        if(parsed.error){
            return NextResponse.json({error: "Validation Failed", details: parsed.error.flatten().fieldErrors}, {status: 400})
        }

        const leave = await prisma.leaveRequest.findUnique({
            where: {id},
            include: {
                user: {
                    select: {
                        facultyProfile: {
                            select: {
                                departmentId: true,
                                
                            }
                        }
                    }
                }
            }
        })

    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}