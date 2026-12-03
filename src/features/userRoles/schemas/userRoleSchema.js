import { z } from "zod";
export const createUserRoleSchema = (editing = false) => z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().min(1, "Phone is required").max(30),
  role: z.string().min(1, "Role is required"),
  password: z.string().refine(value => editing || value.trim().length > 0, "Password is required"),
});
