
import { z } from "zod";

export const createAttendanceSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),

  date: z.string().datetime(),

  status: z.enum([
    "PRESENT",
    "ABSENT",
    "ON_LEAVE",
    "HALF_DAY",
  ]),

  checkIn: z.string().datetime().nullable().optional(),

  checkOut: z.string().datetime().nullable().optional(),

  remarks: z.string().max(1000).optional(),
});

export const updateAttendanceSchema =
  createAttendanceSchema.partial();
