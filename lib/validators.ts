import { z } from "zod";

export const createAppointmentSchema = z.object({
  slotId: z.string().min(1),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  reason: z.string().min(3),
  confirmed: z.boolean().refine((v) => v)
});

export const rescheduleSchema = z.object({ newSlotId: z.string().min(1) });

export const verifySchema = z.object({
  taskId: z.string(),
  expect: z
    .object({
      service: z.string().optional(),
      afterTime: z.string().optional(),
      status: z.string().optional()
    })
    .optional()
});
