import { z } from "zod";

export const sizeSchema = z.object({
  value: z.string().trim().min(1, "Size is required").max(30, "Size cannot exceed 30 characters"),
  description: z.string().max(500, "Description must not exceed 500 characters").optional(),
});
