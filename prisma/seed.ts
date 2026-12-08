import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const forceLocal = process.argv.includes("--local") || process.env.SEED_LOCAL === "1" || process.env.USE_REMOTE_DB === "false";
const forceRemote = process.argv.includes("--remote") || process.env.USE_REMOTE_DB === "true";
const isProduction = process.env.NODE_ENV === "production";

const useRemoteDb = forceRemote || (!forceLocal && isProduction);
const dbUrl = useRemoteDb
  ? process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./prisma/dev.db"
  : process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || "file:./prisma/dev.db";

const adapter = new PrismaLibSql({
  url: dbUrl,
  authToken: useRemoteDb ? process.env.TURSO_AUTH_TOKEN : undefined,
});

const prisma = new PrismaClient({ adapter });

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function atTime(day: Date, hours: number, minutes: number): Date {
  const d = new Date(day);
  d.setUTCHours(hours, minutes, 0, 0);
  return d;
}

async function main() {
  console.log(`Seeding database (${useRemoteDb ? "remote Turso" : "local SQLite"}: ${dbUrl.split(":")[0]})...`);

  const hashedPassword = await hash("password123", 10);
  const today = startOfUtcDay(new Date());
  const todayDow = today.getUTCDay();
  const activeDow = todayDow === 0 ? 1 : todayDow; // ensure weekday schedule exists for today

  // ============================================
  // 1. CLEAR EXISTING DATA (reverse dependency order for idempotency)
  // ============================================
  await prisma.edgeSyncEvent.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.securityFlag.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.approval.deleteMany();
  await prisma.correctionRequest.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.substitution.deleteMany();
  await prisma.teachingSession.deleteMany();
  await prisma.facultyDailyAttendance.deleteMany();
  await prisma.facultyPresenceEvent.deleteMany();
  await prisma.studentDailyAttendance.deleteMany();
  await prisma.attendanceEvent.deleteMany();
  await prisma.device.deleteMany();
  await prisma.hardwareNode.deleteMany();
  await prisma.qRLocation.deleteMany();
  await prisma.attendancePolicy.deleteMany();
  await prisma.academicCalendar.deleteMany();
  await prisma.classSchedule.deleteMany();
  await prisma.tGAssignment.deleteMany();
  await prisma.subjectAssignment.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.facultyProfile.deleteMany();
  await prisma.section.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();

  // ============================================
  // 2. DEPARTMENT & ACADEMIC STRUCTURE
  // ============================================
  const compDept = await prisma.department.create({
    data: {
      name: "Computer Engineering",
      code: "COMP",
      isActive: true,
    },
  });

  const itDept = await prisma.department.create({
    data: {
      name: "Information Technology",
      code: "IT",
      isActive: true,
    },
  });

  const yearNames = ["FE", "SE", "TE", "BE"] as const;
  const academicYears: Record<string, { id: string; name: string }> = {};

  for (const name of yearNames) {
    academicYears[name] = await prisma.academicYear.create({
      data: {
        name,
        year: "2024-25",
        departmentId: compDept.id,
        isActive: true,
      },
    });
  }

  // Batches & Sections for TE (and Batch-A for FE/SE/BE)
  const batchA = await prisma.batch.create({
    data: { name: "Batch-A", academicYearId: academicYears.TE.id },
  });
  const batchB = await prisma.batch.create({
    data: { name: "Batch-B", academicYearId: academicYears.TE.id },
  });

  for (const yr of ["FE", "SE", "BE"] as const) {
    const b = await prisma.batch.create({
      data: { name: "Batch-A", academicYearId: academicYears[yr].id },
    });
    await prisma.section.create({
      data: { name: "Section-1", batchId: b.id },
    });
  }

  const sectionA1 = await prisma.section.create({
    data: { name: "Section-1", batchId: batchA.id },
  });
  const sectionB1 = await prisma.section.create({
    data: { name: "Section-1", batchId: batchB.id },
  });

  // ============================================
  // 3. ATTENDANCE POLICIES
  // ============================================
  await prisma.attendancePolicy.create({
    data: {
      departmentId: compDept.id,
      lateThresholdMinutes: 15,
      attendanceWindowStart: "08:00",
      attendanceWindowEnd: "17:00",
      minimumPercentage: 75.0,
      warningPercentage: 78.0,
      facultyReportingTime: "09:00",
      departmentCloseTime: "17:00",
      isActive: true,
    },
  });

  await prisma.attendancePolicy.create({
    data: {
      departmentId: itDept.id,
      lateThresholdMinutes: 15,
      attendanceWindowStart: "08:30",
      attendanceWindowEnd: "17:30",
      minimumPercentage: 75.0,
      warningPercentage: 80.0,
      facultyReportingTime: "09:00",
      departmentCloseTime: "17:30",
      isActive: true,
    },
  });

  // ============================================
  // 4. USERS & PROFILES (Admin, HOD, TG, Faculty, Students)
  // ============================================
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@department.edu",
      password: hashedPassword,
      name: "System Administrator",
      phone: "+91 98765 43214",
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  const facultySeedData = [
    {
      email: "hod@department.edu",
      name: "Dr. Suresh Patil",
      phone: "+91 98765 43213",
      role: "HOD" as const,
      employeeId: "EMP-COMP-101",
      designation: "Professor & Head of Department",
      todayStatus: "PRESENT" as const,
      checkInOffsetMins: 8 * 60 + 45,
      isLate: false,
    },
    {
      email: "tg@department.edu",
      name: "Dr. Rajesh Kulkarni",
      phone: "+91 98765 43212",
      role: "TG" as const,
      employeeId: "EMP-COMP-104",
      designation: "Associate Professor & TG (TE)",
      todayStatus: "PRESENT" as const,
      checkInOffsetMins: 8 * 60 + 55,
      isLate: false,
    },
    {
      email: "faculty@department.edu",
      name: "Prof. Anjali Verma",
      phone: "+91 98765 43211",
      role: "FACULTY" as const,
      employeeId: "EMP-COMP-108",
      designation: "Assistant Professor",
      todayStatus: "PRESENT" as const,
      checkInOffsetMins: 9 * 60 + 2,
      isLate: false,
    },
    {
      email: "manish.shinde@department.edu",
      name: "Prof. Manish Shinde",
      phone: "+91 98765 43221",
      role: "FACULTY" as const,
      employeeId: "EMP-COMP-112",
      designation: "Assistant Professor",
      todayStatus: "LATE" as const,
      checkInOffsetMins: 9 * 60 + 22,
      isLate: true,
    },
    {
      email: "deepa.iyer@department.edu",
      name: "Prof. Deepa Iyer",
      phone: "+91 98765 43222",
      role: "FACULTY" as const,
      employeeId: "EMP-COMP-115",
      designation: "Assistant Professor",
      todayStatus: "APPROVED_LEAVE" as const,
      checkInOffsetMins: null,
      isLate: false,
    },
  ];

  const facultyByEmail: Record<string, { userId: string; profileId: string; name: string }> = {};

  for (const f of facultySeedData) {
    const user = await prisma.user.create({
      data: {
        email: f.email,
        password: hashedPassword,
        name: f.name,
        phone: f.phone,
        role: f.role,
        isActive: true,
        facultyProfile: {
          create: {
            employeeId: f.employeeId,
            departmentId: compDept.id,
            designation: f.designation,
          },
        },
      },
      include: { facultyProfile: true },
    });

    facultyByEmail[f.email] = {
      userId: user.id,
      profileId: user.facultyProfile!.id,
      name: user.name,
    };
  }

  const hodFaculty = facultyByEmail["hod@department.edu"];
  const tgFaculty = facultyByEmail["tg@department.edu"];
  const anjaliFaculty = facultyByEmail["faculty@department.edu"];
  const manishFaculty = facultyByEmail["manish.shinde@department.edu"];
  const deepaFaculty = facultyByEmail["deepa.iyer@department.edu"];

  const studentSeedData = [
    {
      email: "student@department.edu",
      name: "Rahul Sharma",
      phone: "+91 98765 43210",
      enrollmentNo: "EN2024COMP042",
      rollNo: "TE-01",
      batchId: batchA.id,
      sectionId: sectionA1.id,
      targetRate: 0.88,
      todayStatus: "PRESENT" as const,
      todayMins: 9 * 60 + 12,
    },
    {
      email: "pooja.patel@department.edu",
      name: "Pooja Patel",
      phone: "+91 98765 43231",
      enrollmentNo: "EN2024COMP043",
      rollNo: "TE-02",
      batchId: batchA.id,
      sectionId: sectionA1.id,
      targetRate: 0.72,
      todayStatus: "LATE" as const,
      todayMins: 9 * 60 + 34,
    },
    {
      email: "amit.deshmukh@department.edu",
      name: "Amit Deshmukh",
      phone: "+91 98765 43232",
      enrollmentNo: "EN2024COMP044",
      rollNo: "TE-03",
      batchId: batchA.id,
      sectionId: sectionA1.id,
      targetRate: 0.68,
      todayStatus: "ABSENT" as const,
      todayMins: null,
    },
    {
      email: "sneha.joshi@department.edu",
      name: "Sneha Joshi",
      phone: "+91 98765 43233",
      enrollmentNo: "EN2024COMP045",
      rollNo: "TE-04",
      batchId: batchB.id,
      sectionId: sectionB1.id,
      targetRate: 0.92,
      todayStatus: "PRESENT" as const,
      todayMins: 8 * 60 + 58,
    },
    {
      email: "vikram.malhotra@department.edu",
      name: "Vikram Malhotra",
      phone: "+91 98765 43234",
      enrollmentNo: "EN2024COMP046",
      rollNo: "TE-05",
      batchId: batchB.id,
      sectionId: sectionB1.id,
      targetRate: 0.72,
      todayStatus: "APPROVED_LEAVE" as const,
      todayMins: null,
    },
    {
      email: "neha.kulkarni@department.edu",
      name: "Neha Kulkarni",
      phone: "+91 98765 43235",
      enrollmentNo: "EN2024COMP047",
      rollNo: "TE-06",
      batchId: batchA.id,
      sectionId: sectionA1.id,
      targetRate: 0.88,
      todayStatus: "PRESENT" as const,
      todayMins: 9 * 60 + 5,
    },
    {
      email: "rohan.nair@department.edu",
      name: "Rohan Nair",
      phone: "+91 98765 43236",
      enrollmentNo: "EN2024COMP048",
      rollNo: "TE-07",
      batchId: batchB.id,
      sectionId: sectionB1.id,
      targetRate: 0.64,
      todayStatus: "ABSENT" as const,
      todayMins: null,
    },
    {
      email: "tanvi.sawant@department.edu",
      name: "Tanvi Sawant",
      phone: "+91 98765 43237",
      enrollmentNo: "EN2024COMP049",
      rollNo: "TE-08",
      batchId: batchA.id,
      sectionId: sectionA1.id,
      targetRate: 0.96,
      todayStatus: "PRESENT" as const,
      todayMins: 8 * 60 + 45,
    },
  ];

  const studentsByEnrollment: Record<
    string,
    { userId: string; profileId: string; name: string; enrollmentNo: string; rollNo: string; targetRate: number; todayStatus: "PRESENT" | "LATE" | "ABSENT" | "APPROVED_LEAVE"; todayMins: number | null }
  > = {};

  for (const s of studentSeedData) {
    const user = await prisma.user.create({
      data: {
        email: s.email,
        password: hashedPassword,
        name: s.name,
        phone: s.phone,
        role: "STUDENT",
        isActive: true,
        studentProfile: {
          create: {
            enrollmentNo: s.enrollmentNo,
            academicYearId: academicYears.TE.id,
            batchId: s.batchId,
            sectionId: s.sectionId,
            rollNo: s.rollNo,
          },
        },
      },
      include: { studentProfile: true },
    });

    studentsByEnrollment[s.enrollmentNo] = {
      userId: user.id,
      profileId: user.studentProfile!.id,
      name: user.name,
      enrollmentNo: s.enrollmentNo,
      rollNo: s.rollNo,
      targetRate: s.targetRate,
      todayStatus: s.todayStatus,
      todayMins: s.todayMins,
    };
  }

  const rahul = studentsByEnrollment["EN2024COMP042"];
  const pooja = studentsByEnrollment["EN2024COMP043"];
  const amit = studentsByEnrollment["EN2024COMP044"];
  const sneha = studentsByEnrollment["EN2024COMP045"];
  const vikram = studentsByEnrollment["EN2024COMP046"];
  const rohan = studentsByEnrollment["EN2024COMP048"];

  // ============================================
  // 5. SUBJECTS, ALLOCATIONS & TG ASSIGNMENTS
  // ============================================
  const cs301 = await prisma.subject.create({
    data: {
      name: "Advanced Database Systems",
      code: "CS301",
      subjectType: "THEORY",
      academicYearId: academicYears.TE.id,
    },
  });
  const cs302 = await prisma.subject.create({
    data: {
      name: "Computer Networks",
      code: "CS302",
      subjectType: "THEORY",
      academicYearId: academicYears.TE.id,
    },
  });
  const cs303 = await prisma.subject.create({
    data: {
      name: "Operating Systems",
      code: "CS303",
      subjectType: "THEORY",
      academicYearId: academicYears.TE.id,
    },
  });
  const cs304 = await prisma.subject.create({
    data: {
      name: "Software Engineering",
      code: "CS304",
      subjectType: "THEORY",
      academicYearId: academicYears.TE.id,
    },
  });
  const cs305p = await prisma.subject.create({
    data: {
      name: "Database Lab",
      code: "CS305P",
      subjectType: "PRACTICAL",
      academicYearId: academicYears.TE.id,
    },
  });
  const cs306 = await prisma.subject.create({
    data: {
      name: "Machine Learning",
      code: "CS306",
      subjectType: "THEORY",
      academicYearId: academicYears.TE.id,
    },
  });

  await prisma.subjectAssignment.createMany({
    data: [
      { subjectId: cs301.id, facultyId: hodFaculty.profileId, academicYearId: academicYears.TE.id },
      { subjectId: cs302.id, facultyId: anjaliFaculty.profileId, academicYearId: academicYears.TE.id },
      { subjectId: cs303.id, facultyId: tgFaculty.profileId, academicYearId: academicYears.TE.id },
      { subjectId: cs304.id, facultyId: manishFaculty.profileId, academicYearId: academicYears.TE.id },
      { subjectId: cs305p.id, facultyId: anjaliFaculty.profileId, academicYearId: academicYears.TE.id },
      { subjectId: cs306.id, facultyId: deepaFaculty.profileId, academicYearId: academicYears.TE.id },
    ],
  });

  await prisma.tGAssignment.createMany({
    data: [
      { facultyId: tgFaculty.profileId, academicYearId: academicYears.TE.id, batchId: batchA.id },
      { facultyId: tgFaculty.profileId, academicYearId: academicYears.TE.id, batchId: batchB.id },
    ],
  });

  // ============================================
  // 6. CLASS SCHEDULES (Today + Weekly Timetable)
  // ============================================
  const todaySchedules = await Promise.all([
    prisma.classSchedule.create({
      data: {
        academicYearId: academicYears.TE.id,
        subjectId: cs302.id,
        facultyId: anjaliFaculty.profileId,
        dayOfWeek: activeDow,
        startTime: "09:00",
        endTime: "10:00",
        room: "CR-301",
      },
    }),
    prisma.classSchedule.create({
      data: {
        academicYearId: academicYears.TE.id,
        subjectId: cs303.id,
        facultyId: tgFaculty.profileId,
        dayOfWeek: activeDow,
        startTime: "10:00",
        endTime: "11:00",
        room: "CR-301",
      },
    }),
    prisma.classSchedule.create({
      data: {
        academicYearId: academicYears.TE.id,
        subjectId: cs304.id,
        facultyId: manishFaculty.profileId,
        dayOfWeek: activeDow,
        startTime: "11:15",
        endTime: "12:15",
        room: "CR-301",
      },
    }),
    prisma.classSchedule.create({
      data: {
        academicYearId: academicYears.TE.id,
        subjectId: cs305p.id,
        facultyId: anjaliFaculty.profileId,
        dayOfWeek: activeDow,
        startTime: "13:00",
        endTime: "14:00",
        room: "Lab-3",
      },
    }),
    prisma.classSchedule.create({
      data: {
        academicYearId: academicYears.TE.id,
        subjectId: cs306.id,
        facultyId: deepaFaculty.profileId,
        dayOfWeek: activeDow,
        startTime: "14:00",
        endTime: "15:00",
        room: "CR-301",
      },
    }),
  ]);

  // Add schedules for remaining weekdays (Mon-Fri)
  for (const dow of [1, 2, 3, 4, 5]) {
    if (dow === activeDow) continue;
    await prisma.classSchedule.createMany({
      data: [
        {
          academicYearId: academicYears.TE.id,
          subjectId: cs301.id,
          facultyId: hodFaculty.profileId,
          dayOfWeek: dow,
          startTime: "09:00",
          endTime: "10:00",
          room: "CR-301",
        },
        {
          academicYearId: academicYears.TE.id,
          subjectId: cs302.id,
          facultyId: anjaliFaculty.profileId,
          dayOfWeek: dow,
          startTime: "10:00",
          endTime: "11:00",
          room: "CR-301",
        },
        {
          academicYearId: academicYears.TE.id,
          subjectId: cs303.id,
          facultyId: tgFaculty.profileId,
          dayOfWeek: dow,
          startTime: "11:15",
          endTime: "12:15",
          room: "CR-301",
        },
        {
          academicYearId: academicYears.TE.id,
          subjectId: cs306.id,
          facultyId: deepaFaculty.profileId,
          dayOfWeek: dow,
          startTime: "14:00",
          endTime: "15:00",
          room: "CR-301",
        },
      ],
    });
  }

  // ============================================
  // 7. HARDWARE NODES, QR LOCATIONS & DEVICES
  // ============================================
  const hwCentral = await prisma.hardwareNode.create({
    data: {
      nodeId: "ESP32S3-COMP-CENTRAL-01",
      label: "Central Dept BLE Node (Lab 301)",
      firmwareVer: "v2.1.0-secure-ble",
      location: "Room 301 / Lab Wing",
      isOnline: true,
      lastSeen: new Date(),
      isActive: true,
    },
  });

  await prisma.hardwareNode.create({
    data: {
      nodeId: "ESP32S3-COMP-FE-02",
      label: "First Year Classroom BLE",
      firmwareVer: "v2.1.0-secure-ble",
      location: "Room 101",
      isOnline: false,
      lastSeen: addDays(today, 0),
      isActive: true,
    },
  });

  await prisma.qRLocation.createMany({
    data: [
      {
        locationCode: "QR-COMP-FE-CLASSROOM",
        label: "First Year Classroom (Room 101)",
        academicYearId: academicYears.FE.id,
        locationType: "CLASSROOM",
      },
      {
        locationCode: "QR-COMP-SE-CLASSROOM",
        label: "Second Year Classroom (Room 201)",
        academicYearId: academicYears.SE.id,
        locationType: "CLASSROOM",
      },
      {
        locationCode: "QR-COMP-TE-CLASSROOM",
        label: "Third Year Classroom (Room 301)",
        academicYearId: academicYears.TE.id,
        locationType: "CLASSROOM",
      },
      {
        locationCode: "QR-COMP-BE-CLASSROOM",
        label: "Fourth Year Classroom (Room 401)",
        academicYearId: academicYears.BE.id,
        locationType: "CLASSROOM",
      },
      {
        locationCode: "QR-COMP-FACULTY-ROOM",
        label: "Faculty Room Entrance (Presence QR)",
        academicYearId: academicYears.TE.id,
        locationType: "FACULTY_ROOM",
      },
    ],
  });

  await prisma.device.createMany({
    data: [
      {
        studentProfileId: rahul.profileId,
        deviceIdentifier: "DEV-ANDROID-RAHUL-01",
        publicKey: "pk_demo_rahul_ed25519_001",
        isActive: true,
      },
      {
        studentProfileId: pooja.profileId,
        deviceIdentifier: "DEV-IOS-POOJA-02",
        publicKey: "pk_demo_pooja_ed25519_002",
        isActive: true,
      },
      {
        studentProfileId: sneha.profileId,
        deviceIdentifier: "DEV-ANDROID-SNEHA-04",
        publicKey: "pk_demo_sneha_ed25519_004",
        isActive: true,
      },
    ],
  });

  // ============================================
  // 8. ACADEMIC CALENDAR + STUDENT & FACULTY ATTENDANCE (Last 30 days)
  // ============================================
  const workingDays: Date[] = [];

  for (let offset = 30; offset >= 0; offset--) {
    const day = addDays(today, -offset);
    const dow = day.getUTCDay();
    const isSunday = dow === 0;
    const isHoliday = isSunday || offset === 18;

    await prisma.academicCalendar.create({
      data: {
        date: day,
        academicYearId: academicYears.TE.id,
        dayType: isHoliday ? "HOLIDAY" : offset === 10 ? "SPECIAL" : "WORKING",
        description: isSunday
          ? "Sunday"
          : offset === 18
            ? "Department Foundation Holiday"
            : offset === 10
              ? "HackQuest Technical Symposium"
              : "Regular Academic Day",
        isEligibleForAttendance: !isHoliday,
      },
    });

    if (!isHoliday) {
      workingDays.push(day);
    }
  }

  let hwCounter = 1;
  for (let dayIdx = 0; dayIdx < workingDays.length; dayIdx++) {
    const day = workingDays[dayIdx];
    const isToday = day.getTime() === today.getTime();

    // Student daily attendance + events
    for (const student of Object.values(studentsByEnrollment)) {
      let status: "PRESENT" | "LATE" | "ABSENT" | "APPROVED_LEAVE";
      let scanTime: Date | null = null;

      if (isToday) {
        status = student.todayStatus;
        if (student.todayMins !== null) {
          scanTime = atTime(day, Math.floor(student.todayMins / 60), student.todayMins % 60);
        }
      } else {
        const threshold = Math.round(student.targetRate * 100);
        const bucket = ((dayIdx * 37 + student.rollNo.charCodeAt(3) * 13) % 100);
        if (student.enrollmentNo === "EN2024COMP046" && dayIdx >= workingDays.length - 3 && dayIdx < workingDays.length - 1) {
          status = "APPROVED_LEAVE";
        } else if (bucket < threshold - 8) {
          status = "PRESENT";
          scanTime = atTime(day, 8, 52 + (dayIdx % 12));
        } else if (bucket < threshold) {
          status = "LATE";
          scanTime = atTime(day, 9, 18 + (dayIdx % 15));
        } else {
          status = "ABSENT";
        }
      }

      await prisma.studentDailyAttendance.create({
        data: {
          studentProfileId: student.profileId,
          date: day,
          status,
          markedById: status === "ABSENT" || status === "APPROVED_LEAVE" ? tgFaculty.userId : undefined,
          markedAt: scanTime ?? atTime(day, 10, 0),
          remarks:
            status === "APPROVED_LEAVE"
              ? "Approved leave"
              : status === "LATE"
                ? "Arrived after 15 min threshold"
                : undefined,
        },
      });

      if (scanTime) {
        await prisma.attendanceEvent.create({
          data: {
            studentProfileId: student.profileId,
            date: day,
            timestamp: scanTime,
            source: isToday ? "MANUAL" : "HARDWARE",
            isProcessed: true,
            hardwareNodeId: isToday ? undefined : hwCentral.id,
            eventIdFromHw: isToday ? undefined : `HW-EVT-${String(hwCounter++).padStart(5, "0")}`,
            rawData: { room: "CR-301", method: isToday ? "QR_WEB" : "BLE_NODE" },
          },
        });
      }
    }

    // Faculty daily attendance + presence events
    for (const f of facultySeedData) {
      const fac = facultyByEmail[f.email];
      const status = isToday ? f.todayStatus : "PRESENT";
      const entryMins = isToday ? f.checkInOffsetMins : 8 * 60 + 50;
      const entryTime = entryMins !== null ? atTime(day, Math.floor(entryMins / 60), entryMins % 60) : null;
      const exitTime = !isToday && entryTime ? atTime(day, 17, 5) : null;

      await prisma.facultyDailyAttendance.create({
        data: {
          facultyId: fac.profileId,
          date: day,
          status,
          entryTime,
          exitTime,
          isLate: isToday ? f.isLate : false,
          remarks: status === "APPROVED_LEAVE" ? "Approved duty/casual leave" : undefined,
        },
      });

      if (entryTime) {
        await prisma.facultyPresenceEvent.create({
          data: {
            facultyId: fac.profileId,
            date: day,
            scanType: "ENTRY",
            timestamp: entryTime,
          },
        });
      }
      if (exitTime) {
        await prisma.facultyPresenceEvent.create({
          data: {
            facultyId: fac.profileId,
            date: day,
            scanType: "EXIT",
            timestamp: exitTime,
          },
        });
      }
    }
  }

  // ============================================
  // 9. TEACHING SESSIONS & SUBSTITUTIONS
  // ============================================
  await prisma.teachingSession.createMany({
    data: [
      {
        classScheduleId: todaySchedules[0].id,
        facultyId: anjaliFaculty.profileId,
        date: today,
        scheduledStart: "09:00",
        scheduledEnd: "10:00",
        actualStart: atTime(today, 9, 2),
        actualEnd: atTime(today, 10, 0),
        actualDurationMins: 58,
        status: "COMPLETED",
        isLateStart: false,
      },
      {
        classScheduleId: todaySchedules[1].id,
        facultyId: tgFaculty.profileId,
        date: today,
        scheduledStart: "10:00",
        scheduledEnd: "11:00",
        actualStart: atTime(today, 10, 1),
        status: "IN_PROGRESS",
        isLateStart: false,
      },
      {
        classScheduleId: todaySchedules[2].id,
        facultyId: manishFaculty.profileId,
        date: today,
        scheduledStart: "11:15",
        scheduledEnd: "12:15",
        status: "SCHEDULED",
      },
      {
        classScheduleId: todaySchedules[3].id,
        facultyId: anjaliFaculty.profileId,
        date: today,
        scheduledStart: "13:00",
        scheduledEnd: "14:00",
        status: "SCHEDULED",
      },
      {
        classScheduleId: todaySchedules[4].id,
        facultyId: deepaFaculty.profileId,
        substituteFacultyId: tgFaculty.profileId,
        date: today,
        scheduledStart: "14:00",
        scheduledEnd: "15:00",
        status: "SCHEDULED",
        isSubstituted: true,
        remarks: "Substituted by Dr. Rajesh Kulkarni due to approved leave",
      },
    ],
  });

  await prisma.substitution.createMany({
    data: [
      {
        originalFacultyId: deepaFaculty.profileId,
        substituteFacultyId: tgFaculty.profileId,
        classScheduleId: todaySchedules[4].id,
        date: today,
        type: "PLANNED",
        reason: "On approved duty leave",
        status: "APPROVED",
        approvedById: hodFaculty.userId,
        approvedAt: addDays(today, -1),
      },
      {
        originalFacultyId: manishFaculty.profileId,
        substituteFacultyId: anjaliFaculty.profileId,
        classScheduleId: todaySchedules[2].id,
        date: addDays(today, 1),
        type: "EMERGENCY",
        reason: "Emergency medical appointment",
        status: "PENDING",
      },
    ],
  });

  // ============================================
  // 10. LEAVE REQUESTS, CORRECTIONS & APPROVALS
  // ============================================
  await prisma.leaveRequest.create({
    data: {
      userId: rahul.userId,
      leaveType: "SICK",
      startDate: addDays(today, 2),
      endDate: addDays(today, 4),
      reason: "Viral fever and doctor-advised rest",
      status: "PENDING_TG",
      documents: ["/uploads/medical-cert-rahul.pdf"],
    },
  });

  const vikramLeave = await prisma.leaveRequest.create({
    data: {
      userId: vikram.userId,
      leaveType: "DUTY",
      startDate: addDays(today, -2),
      endDate: today,
      reason: "Representing college at Smart India Hackathon finals",
      status: "APPROVED",
      documents: ["/uploads/sih-invitation-vikram.pdf"],
    },
  });

  const deepaLeave = await prisma.leaveRequest.create({
    data: {
      userId: deepaFaculty.userId,
      leaveType: "CASUAL",
      startDate: today,
      endDate: today,
      reason: "Attending University Academic Council meeting",
      status: "APPROVED",
      documents: [],
    },
  });

  await prisma.leaveRequest.create({
    data: {
      userId: amit.userId,
      leaveType: "CASUAL",
      startDate: addDays(today, 5),
      endDate: addDays(today, 6),
      reason: "Family wedding event in hometown",
      status: "PENDING_TG",
      documents: [],
    },
  });

  await prisma.approval.createMany({
    data: [
      {
        leaveRequestId: vikramLeave.id,
        approverUserId: tgFaculty.userId,
        action: "APPROVE",
        stage: "TG",
        remarks: "Verified hackathon participation letter",
      },
      {
        leaveRequestId: vikramLeave.id,
        approverUserId: hodFaculty.userId,
        action: "APPROVE",
        stage: "HOD",
        remarks: "Approved duty leave",
      },
      {
        leaveRequestId: deepaLeave.id,
        approverUserId: hodFaculty.userId,
        action: "APPROVE",
        stage: "HOD",
        remarks: "Approved; substitution arranged",
      },
    ],
  });

  await prisma.correctionRequest.create({
    data: {
      userId: pooja.userId,
      targetDate: addDays(today, -2),
      currentStatus: "ABSENT",
      requestedStatus: "PRESENT",
      reason: "BLE hardware failed to scan due to Lab PC timeout; arrived before 9:15 AM",
      evidence: [],
      status: "PENDING",
    },
  });

  const rohanCorrection = await prisma.correctionRequest.create({
    data: {
      userId: rohan.userId,
      targetDate: addDays(today, -5),
      currentStatus: "ABSENT",
      requestedStatus: "PRESENT",
      reason: "Attended NSS blood donation camp during morning hours",
      evidence: ["/uploads/nss-camp-rohan.pdf"],
      status: "APPROVED",
    },
  });

  await prisma.approval.create({
    data: {
      correctionRequestId: rohanCorrection.id,
      approverUserId: tgFaculty.userId,
      action: "APPROVE",
      stage: "TG",
      remarks: "Verified NSS coordinator attendance sheet",
    },
  });

  // ============================================
  // 11. NOTIFICATIONS, SECURITY FLAGS, AUDIT LOGS & EDGE SYNC
  // ============================================
  await prisma.notification.createMany({
    data: [
      {
        userId: rahul.userId,
        title: "Mid-Term Academic Audit & Attendance Review",
        message: "All students having attendance below 75% are directed to meet their respective Teacher Guardians by Friday.",
        type: "GENERAL",
        isRead: false,
        metadata: { sender: "HOD Office", important: true },
      },
      {
        userId: pooja.userId,
        title: "Attendance Below 75% Threshold",
        message: "Your current attendance is below 75%. Please meet Dr. Rajesh Kulkarni (TG) immediately.",
        type: "ATTENDANCE_WARNING",
        isRead: false,
      },
      {
        userId: amit.userId,
        title: "Attendance Deficit Warning",
        message: "Your attendance has dropped below 70%. You risk detention if not improved.",
        type: "ATTENDANCE_WARNING",
        isRead: false,
      },
      {
        userId: vikram.userId,
        title: "Duty Leave Approved",
        message: "Your duty leave request for Smart India Hackathon finals has been approved by HOD.",
        type: "LEAVE_UPDATE",
        isRead: true,
      },
      {
        userId: tgFaculty.userId,
        title: "Pending Leave & Correction Reviews",
        message: "You have 2 pending leave applications and 1 attendance correction waiting for TG review.",
        type: "GENERAL",
        isRead: false,
      },
    ],
  });

  await prisma.securityFlag.createMany({
    data: [
      {
        userId: amit.userId,
        eventType: "REPLAY_ATTACK_DETECTED",
        description: "Cryptographic challenge nonces repeated from unregistered device (Device UUID: f821-ab99)",
        severity: "HIGH",
        isResolved: false,
      },
      {
        userId: manishFaculty.userId,
        eventType: "WRONG_CLASSROOM_QR_SCAN",
        description: "Prof. Manish Shinde scanned BE classroom QR while scheduled in SE Room 201",
        severity: "MEDIUM",
        isResolved: true,
        resolvedById: hodFaculty.userId,
        resolvedAt: addDays(today, -1),
        resolution: "Verified accidental scan during room switch",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminUser.id,
        action: "SEED_INITIALIZATION",
        entityType: "SYSTEM",
        newValues: { department: "COMP", academicYear: "2024-25" },
      },
      {
        userId: hodFaculty.userId,
        action: "APPROVE_SUBSTITUTION",
        entityType: "Substitution",
        newValues: { original: "Prof. Deepa Iyer", substitute: "Dr. Rajesh Kulkarni" },
      },
    ],
  });

  await prisma.edgeSyncEvent.createMany({
    data: [
      {
        eventId: "EDGE-SYNC-0001",
        eventType: "BLE_BATCH_ATTENDANCE",
        payload: { nodeId: "ESP32S3-COMP-CENTRAL-01", count: 8 },
        isSynced: true,
        syncedAt: new Date(),
        retryCount: 0,
      },
      {
        eventId: "EDGE-SYNC-0002",
        eventType: "BLE_BATCH_ATTENDANCE",
        payload: { nodeId: "ESP32S3-COMP-FE-02", count: 3 },
        isSynced: false,
        retryCount: 2,
        lastError: "Node offline during scheduled sync window",
      },
    ],
  });

  console.log("Seed completed successfully!");
  console.log("Demo login password for all accounts: password123");
  console.log("Accounts:");
  console.log("  STUDENT     : student@department.edu");
  console.log("  FACULTY     : faculty@department.edu");
  console.log("  TG          : tg@department.edu");
  console.log("  HOD         : hod@department.edu");
  console.log("  SUPER_ADMIN : admin@department.edu");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
