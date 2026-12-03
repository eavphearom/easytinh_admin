import { z } from "zod";

export const departmentSchema = z.object({
  code: z.string().trim().min(1, "Code is required").toUpperCase().max(100, "Code cannot exceed 100 characters"),
  name: z.string().trim().min(1, "Name is required").max(150, "Name cannot exceed 150 characters"),
  is_active: z.boolean(),
});

export function departmentPayload(values) {
  return departmentSchema.parse(values);
}

export function departmentSelectionError(value, options) {
  if (!value) return "Department is required";
  return options.some(option => option.value === String(value))
    ? "" : "Select an active department before saving.";
}
