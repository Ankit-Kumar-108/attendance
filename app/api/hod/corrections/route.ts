import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { approvalSchema } from "@/lib/validations/forms";

export async function GET(req: NextRequest) {
    try {
        const { session, error } = await requireRole("HOD")
        if (error) return error

        if (!session.user.profileId) {
            return NextResponse.json({ error: "Profile not found" }, { status: 403 })
        }

        const departmentId = await prisma.facultyProfile.findUnique({
            where: { id: session.user.profileId }
        })

        if (!departmentId) {
            return NextResponse.json({ error: "You are Unauthorised" }, { status: 401 })
        }

        const cursor = req.nextUrl.searchParams.get("cursor")
        const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50))

        const corrections = await prisma.correctionRequest.findMany({
            where: {
                user: {
                    OR: [
                        {
                            facultyProfile: {
                                departmentId: departmentId.departmentId
                            }
                        },
                        {
                            studentProfile: {
                                academicYear: {
                                    departmentId: departmentId.departmentId

                                }
                            }
                        }
                    ]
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
                        avatarUrl: true,
                        email: true,
                        phone: true,
                        role: true,
                        studentProfile: {
                            select: {
                                enrollmentNo: true,
                                rollNo: true,
                                batch: {
                                    select: {
                                        name: true
                                    }
                                },
                                section: {
                                    select: {
                                        name: true
                                    }
                                },
                                academicYear: {
                                    select: {
                                        name: true,
                                        year: true,
                                        department: {
                                            select: {
                                                name: true
                                            }
                                        }
                                    }
                                }
                            }
                        },
                        facultyProfile: {
                            select: {
                                employeeId: true,
                                designation: true,
                                department: {
                                    select: {
                                        name: true,
                                        code: true,
                                    },
                                },
                            },
                        },
                    }
                }
            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: limit + 1, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
        })

        const hasMore = corrections.length > limit;
        const data = hasMore ? corrections.slice(0, limit) : corrections;
        const nextCursor = hasMore ? data[data.length - 1].id : null;

        return NextResponse.json({ hasMore, data, nextCursor }, { status: 200 })
    } catch (error) {
        console.error("Internal Server Error: ", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}