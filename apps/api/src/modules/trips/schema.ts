import { z } from "zod";

export const createTripSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  budget: z.number().positive().optional(),
  visibility: z.enum(["PRIVATE", "PARTNER", "PUBLIC"]).default("PRIVATE"),
});

export const updateTripSchema = createTripSchema.partial().extend({
  status: z.enum(["PLANNING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
  rating: z.number().int().min(1).max(5).optional(),
});

export const listTripsQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["PLANNING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
});

export type CreateTripInput = z.infer<typeof createTripSchema>;
export type UpdateTripInput = z.infer<typeof updateTripSchema>;
