import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";


export async function GET(request: NextRequest) {
    try {
        const {session, error} = await requireRole("HOD")
        if(error) return error

        if(!session.user.profileId) {
            return NextResponse.json({error: "Profile not found"}, {status: 403})
        }

        const departmentId = await prisma.facultyProfile.findUnique({
            where: {id: session.user.profileId},
            select: {
                departmentId: true
            }
        })

        if(!departmentId) {
            return NextResponse.json({error: "Unauthorised"}, {status: 401})
        }

        const day = request.nextUrl.searchParams.get("date")
        const now = new Date()
        const date = day
            ? (new Date(`${day}T00:00:00.000Z`))
            : (new Date(
                Date.UTC(now.getUTCFullYear(),
                    now.getUTCMonth(),
                    now.getUTCDate())
            ))

        const faculty = await prisma.facultyProfile.findMany({
            where: {departmentId: departmentId.departmentId},
            select: {
                id: true,
                designation: true,
                employeeId: true,
                user: {
                    select: {
                        name: true,
                        avatarUrl: true,
                        role: true
                    }
                },
                dailyAttendance: {
                    where:{
                        date: date
                    },
                    select: {
                        status: true,
                        entryTime: true,
                        exitTime: true,
                        isLate: true,
                        isHalfDay: true,
                        remarks: true
                    }
                }
            },
            orderBy: {employeeId: "asc"}
        })

        const data = faculty.map((d) => {
            const a = d.dailyAttendance[0]
            return {
                id: d.id,
                name: d.user.name,
                avatarUrl: d.user.avatarUrl,
                role: d.user.role,
                employeeId: d.employeeId,
                designation: d.designation,
                status: a?.status ?? "ABSENT",
                entryTime: a?.entryTime ?? null,
                exitTime: a?.exitTime ?? null,
                isLate: a?.isLate ?? false,
                isHalfDay: a?.isHalfDay ?? false,
                remarks: a?.remarks ?? "",
                isMarked: Boolean(a)
            }
        })

        return NextResponse.json({data, date: date.toISOString().slice(0,10)}, {status: 200})
        
    } catch (error) {
        console.error("Internal Server Error", error)
        return NextResponse.json({error: "Internal Server Error"}, {status: 500})
    }
}