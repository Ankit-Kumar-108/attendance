// ============================================
// Mock Data Repository for Web MVP
// Provides instant high-fidelity data for all 5 roles
// ============================================

import type { Role } from "./types";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  department?: string;
  enrollmentNo?: string;
  employeeId?: string;
  academicYear?: string;
  batch?: string;
  designation?: string;
  avatar?: string;
}

export const MOCK_USERS: Record<string, MockUser> = {
  student: {
    id: "usr_student_1",
    name: "Rahul Sharma",
    email: "student@department.edu",
    role: "STUDENT",
    phone: "+91 98765 43210",
    department: "Computer Engineering",
    enrollmentNo: "EN2024COMP042",
    academicYear: "Third Year (TE)",
    batch: "TE-Batch-A",
  },
  faculty: {
    id: "usr_faculty_1",
    name: "Prof. Anjali Verma",
    email: "faculty@department.edu",
    role: "FACULTY",
    phone: "+91 98765 43211",
    department: "Computer Engineering",
    employeeId: "EMP-COMP-108",
    designation: "Assistant Professor",
  },
  tg: {
    id: "usr_tg_1",
    name: "Dr. Rajesh Kulkarni",
    email: "tg@department.edu",
    role: "TG",
    phone: "+91 98765 43212",
    department: "Computer Engineering",
    employeeId: "EMP-COMP-104",
    designation: "Associate Professor & TG (TE)",
  },
  hod: {
    id: "usr_hod_1",
    name: "Dr. Suresh Patil",
    email: "hod@department.edu",
    role: "HOD",
    phone: "+91 98765 43213",
    department: "Computer Engineering",
    employeeId: "EMP-COMP-101",
    designation: "Professor & Head of Department",
  },
  admin: {
    id: "usr_admin_1",
    name: "System Administrator",
    email: "admin@department.edu",
    role: "SUPER_ADMIN",
    phone: "+91 98765 43214",
    department: "IT Infrastructure Cell",
    employeeId: "ADMIN-SYS-001",
    designation: "Super Administrator",
  },
  parent: {
    id: "usr_parent_1",
    name: "Mr. Ramesh Sharma",
    email: "parent@department.edu",
    role: "PARENT",
    phone: "+91 98765 43215",
    department: "Computer Engineering (Parent)",
    designation: "Guardian of Rahul Sharma (TE-01)",
  },
};

export const MOCK_STUDENTS = [
  { id: "std_1", name: "Rahul Sharma", enrollmentNo: "EN2024COMP042", rollNo: "TE-01", academicYear: "TE", batch: "Batch-A", attendancePercentage: 86.5, status: "PRESENT", lastSeen: "Today, 09:12 AM" },
  { id: "std_2", name: "Pooja Patel", enrollmentNo: "EN2024COMP043", rollNo: "TE-02", academicYear: "TE", batch: "Batch-A", attendancePercentage: 73.2, status: "LATE", lastSeen: "Today, 09:34 AM" },
  { id: "std_3", name: "Amit Deshmukh", enrollmentNo: "EN2024COMP044", rollNo: "TE-03", academicYear: "TE", batch: "Batch-A", attendancePercentage: 68.0, status: "ABSENT", lastSeen: "Yesterday" },
  { id: "std_4", name: "Sneha Joshi", enrollmentNo: "EN2024COMP045", rollNo: "TE-04", academicYear: "TE", batch: "Batch-B", attendancePercentage: 92.4, status: "PRESENT", lastSeen: "Today, 08:58 AM" },
  { id: "std_5", name: "Vikram Malhotra", enrollmentNo: "EN2024COMP046", rollNo: "TE-05", academicYear: "TE", batch: "Batch-B", attendancePercentage: 71.5, status: "APPROVED_LEAVE", lastSeen: "2 days ago" },
  { id: "std_6", name: "Neha Kulkarni", enrollmentNo: "EN2024COMP047", rollNo: "TE-06", academicYear: "TE", batch: "Batch-A", attendancePercentage: 88.0, status: "PRESENT", lastSeen: "Today, 09:05 AM" },
  { id: "std_7", name: "Rohan Nair", enrollmentNo: "EN2024COMP048", rollNo: "TE-07", academicYear: "TE", batch: "Batch-B", attendancePercentage: 64.8, status: "ABSENT", lastSeen: "3 days ago" },
  { id: "std_8", name: "Tanvi Sawant", enrollmentNo: "EN2024COMP049", rollNo: "TE-08", academicYear: "TE", batch: "Batch-A", attendancePercentage: 95.1, status: "PRESENT", lastSeen: "Today, 08:45 AM" },
];

export const MOCK_FACULTY = [
  { id: "fac_1", name: "Dr. Suresh Patil", employeeId: "EMP-101", designation: "Professor & HOD", email: "hod@department.edu", subjects: ["Advanced Database Systems"], todayPresence: "PRESENT", checkIn: "08:45 AM", checkOut: "-" },
  { id: "fac_2", name: "Dr. Rajesh Kulkarni", employeeId: "EMP-104", designation: "Associate Professor (TG)", email: "tg@department.edu", subjects: ["Operating Systems", "Cloud Computing"], todayPresence: "PRESENT", checkIn: "08:55 AM", checkOut: "-" },
  { id: "fac_3", name: "Prof. Anjali Verma", employeeId: "EMP-108", designation: "Assistant Professor", email: "faculty@department.edu", subjects: ["Computer Networks", "Cybersecurity"], todayPresence: "PRESENT", checkIn: "09:02 AM", checkOut: "-" },
  { id: "fac_4", name: "Prof. Manish Shinde", employeeId: "EMP-112", designation: "Assistant Professor", email: "manish.shinde@department.edu", subjects: ["Software Engineering"], todayPresence: "LATE", checkIn: "09:22 AM", checkOut: "-" },
  { id: "fac_5", name: "Prof. Deepa Iyer", employeeId: "EMP-115", designation: "Assistant Professor", email: "deepa.iyer@department.edu", subjects: ["Machine Learning"], todayPresence: "APPROVED_LEAVE", checkIn: "-", checkOut: "-" },
];

export const MOCK_TIMETABLE_TODAY = [
  { id: "tt_1", time: "09:00 - 10:00", subject: "Computer Networks (CS302)", faculty: "Prof. Anjali Verma", room: "CR-301", year: "TE", status: "COMPLETED", isLate: false },
  { id: "tt_2", time: "10:00 - 11:00", subject: "Operating Systems (CS303)", faculty: "Dr. Rajesh Kulkarni", room: "CR-301", year: "TE", status: "IN_PROGRESS", isLate: false },
  { id: "tt_3", time: "11:15 - 12:15", subject: "Software Engineering (CS304)", faculty: "Prof. Manish Shinde", room: "CR-301", year: "TE", status: "SCHEDULED", isLate: false },
  { id: "tt_4", time: "01:00 - 02:00", subject: "Database Lab (CS305P)", faculty: "Prof. Anjali Verma", room: "Lab-3", year: "TE", status: "SCHEDULED", isLate: false },
  { id: "tt_5", time: "02:00 - 03:00", subject: "Machine Learning (CS306)", faculty: "Prof. Deepa Iyer (Sub: Dr. Kulkarni)", room: "CR-301", year: "TE", status: "SCHEDULED", isLate: false, isSubstituted: true },
];

export const MOCK_LEAVE_REQUESTS = [
  { id: "lv_1", applicant: "Rahul Sharma", role: "STUDENT", type: "SICK", startDate: "2026-11-15", endDate: "2026-11-17", days: 3, reason: "Viral fever and doctor-advised rest", status: "PENDING_TG", appliedAt: "2026-11-12" },
  { id: "lv_2", applicant: "Vikram Malhotra", role: "STUDENT", type: "DUTY", startDate: "2026-11-10", endDate: "2026-11-11", days: 2, reason: "Representing college at Smart India Hackathon finals", status: "APPROVED", appliedAt: "2026-11-05" },
  { id: "lv_3", applicant: "Prof. Deepa Iyer", role: "FACULTY", type: "CASUAL", startDate: "2026-11-13", endDate: "2026-11-13", days: 1, reason: "Attending University Academic Council meeting", status: "APPROVED", appliedAt: "2026-11-10" },
  { id: "lv_4", applicant: "Amit Deshmukh", role: "STUDENT", type: "CASUAL", startDate: "2026-11-18", endDate: "2026-11-19", days: 2, reason: "Family wedding event in hometown", status: "PENDING_TG", appliedAt: "2026-11-13" },
];

export const MOCK_CORRECTIONS = [
  { id: "cor_1", studentName: "Pooja Patel", enrollmentNo: "EN2024COMP043", date: "2026-11-11", originalStatus: "ABSENT", requestedStatus: "PRESENT", reason: "BLE hardware failed to scan due to Lab PC timeout; arrived before 9:15 AM", status: "PENDING", appliedAt: "2026-11-12" },
  { id: "cor_2", studentName: "Rohan Nair", enrollmentNo: "EN2024COMP048", date: "2026-11-08", originalStatus: "ABSENT", requestedStatus: "PRESENT", reason: "Attended NSS blood donation camp during morning hours", status: "APPROVED", appliedAt: "2026-11-09" },
];

export const MOCK_SUBSTITUTIONS = [
  { id: "sub_1", date: "2026-11-13", lecture: "Machine Learning (02:00 PM)", regularFaculty: "Prof. Deepa Iyer", substituteFaculty: "Dr. Rajesh Kulkarni", reason: "On approved duty leave", type: "PLANNED", status: "APPROVED" },
  { id: "sub_2", date: "2026-11-14", lecture: "Software Engineering (11:15 AM)", regularFaculty: "Prof. Manish Shinde", substituteFaculty: "Prof. Anjali Verma", reason: "Emergency medical appointment", type: "EMERGENCY", status: "PENDING" },
];

export const MOCK_HARDWARE_NODES = [
  { id: "hw_1", nodeId: "ESP32S3-COMP-CENTRAL-01", label: "Central Dept BLE Node (Lab 301)", firmwareVer: "v2.1.0-secure-ble", status: "ONLINE", lastPing: "Just now", uptime: "14 days, 6 hours", bufferedEvents: 0 },
  { id: "hw_2", nodeId: "ESP32S3-COMP-FE-02", label: "First Year Classroom BLE", firmwareVer: "v2.1.0-secure-ble", status: "OFFLINE", lastPing: "4 hours ago", uptime: "2 days", bufferedEvents: 3 },
];

export const MOCK_QR_LOCATIONS = [
  { id: "qr_1", code: "QR-COMP-FE-CLASSROOM", label: "First Year Classroom (Room 101)", year: "FE", active: true },
  { id: "qr_2", code: "QR-COMP-SE-CLASSROOM", label: "Second Year Classroom (Room 201)", year: "SE", active: true },
  { id: "qr_3", code: "QR-COMP-TE-CLASSROOM", label: "Third Year Classroom (Room 301)", year: "TE", active: true },
  { id: "qr_4", code: "QR-COMP-BE-CLASSROOM", label: "Fourth Year Classroom (Room 401)", year: "BE", active: true },
  { id: "qr_5", code: "QR-COMP-FACULTY-ROOM", label: "Faculty Room Entrance (Presence QR)", year: "ALL", active: true },
];

export const MOCK_SECURITY_FLAGS = [
  { id: "sec_1", timestamp: "2026-11-12 09:14:22", severity: "HIGH", event: "Replay Attack Detected", description: "Cryptographic challenge nonces repeated from device unregistered (Device UUID: f821-ab99)", resolved: false },
  { id: "sec_2", timestamp: "2026-11-11 10:02:11", severity: "MEDIUM", event: "Wrong Classroom QR Scan", description: "Prof. Manish Shinde scanned BE classroom QR while scheduled in SE Room 201", resolved: true },
];

export const MOCK_NOTICES = [
  { id: "not_1", title: "Mid-Term Academic Audit & Attendance Review", date: "2026-11-12", sender: "HOD Office", content: "All students having attendance below 75% are directed to meet their respective Teacher Guardians by Friday.", important: true },
  { id: "not_2", title: "Department Technical Symposium (HackQuest 2026)", date: "2026-11-10", sender: "Academic Coordinator", content: "Registration opens this week. Participating students will receive attendance duty exemptions upon TG recommendation.", important: false },
  { id: "not_3", title: "Revised Timetable for Laboratory Batches", date: "2026-11-05", sender: "Time-Table Committee", content: "Minor adjustments in TE-B database laboratory slots effective from Monday.", important: false },
];

