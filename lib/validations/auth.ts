import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  role: z.enum(["STUDENT", "FACULTY", "TG", "HOD", "SUPER_ADMIN"]),
  // Student fields
  enrollmentNo: z.string().optional(),
  academicYearId: z.string().optional(),
  batchId: z.string().optional(),
  sectionId: z.string().optional(),
  rollNo: z.string().optional(),
  // Faculty fields
  employeeId: z.string().optional(),
  departmentId: z.string().optional(),
  designation: z.string().optional(),
}).refine(
  (data) => {
    if (data.role === "STUDENT") {
      return data.enrollmentNo && data.academicYearId && data.batchId;
    }
    return true;
  },
  { message: "Student requires enrollment number, academic year, and batch", path: ["enrollmentNo"] }
).refine(
  (data) => {
    if (["FACULTY", "TG", "HOD"].includes(data.role)) {
      return data.employeeId && data.departmentId;
    }
    return true;
  },
  { message: "Faculty requires employee ID and department", path: ["employeeId"] }
);

export type CreateUserFormData = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
  role: z.enum(["STUDENT", "FACULTY", "TG", "HOD", "SUPER_ADMIN"]).optional(),
});

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

