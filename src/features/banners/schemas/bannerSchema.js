import { z } from "zod";
export const createBannerSchema = (hasImage = false) => z.object({
  title: z.string().trim().min(1, "Title is required").max(150, "Title cannot exceed 150 characters"),
  subtitle: z.string().trim().max(255, "Subtitle cannot exceed 255 characters").optional(),
  image: z.any().nullable().refine(value => hasImage || (value instanceof File && value.size > 0), "Image is required"),
  is_active: z.boolean(),
});
export const bannerSchema = createBannerSchema();
