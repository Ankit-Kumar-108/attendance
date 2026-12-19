import { NextRequest, NextResponse} from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";


export async function GET(req: NextRequest) {
    try {
        const {session, error} = await requireRole("HOD")
        if(error) return error

        if (!session.user.profileId) {
            return NextResponse.json({error: "Profile not found"}, {status: 401})
        }

        const departmentId = await prisma.facultyProfile.findUnique({
            where: {
                id: session.user.profileId
            },
           select: {
            departmentId: true
           }
        })

        if(!departmentId) {
            return NextResponse.json({error: "unauthorised"}, {status: 401})
        }

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const leave = await prisma.leaveRequest.findMany({
            where: {
               user: {
                OR: [
                {facultyProfile: {departmentId: departmentId.departmentId}},
                {studentProfile: {
                    academicYear: {
                        departmentId: departmentId.departmentId
                    }
                }}
               ]}
            },
            include: {
                approvals: {
                    select: {
                        approver: {
                            select: {
                                name: true
                            }
                        },
                        id: true,
                        stage: true,
                        action: true,
                        remarks: true,
                        createdAt: true
                    },
                    orderBy: {id: "asc"}
                },
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                        avatarUrl: true,
                        role: true,
                        studentProfile: true,
                        facultyProfile: true
                    }
                },
            },
            orderBy: [{createdAt: "desc"}, {id: "desc"}],
            take: limit+1, ...(cursor? {cursor: {id: cursor}, skip: 1}: {})
        })

        const hasMore = leave.length > limit
        const data = hasMore ? leave.slice(0, limit): leave
        const nextCursor = hasMore ? data[data.length-1].id : null

        return NextResponse.json({hasMore, data, nextCursor}, {status: 200})

    } catch (error) {
        console.error("Internal server error: ", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}