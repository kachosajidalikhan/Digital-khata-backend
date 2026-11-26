import { z } from "zod";
const username = z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/);
const password = z.string().min(8).max(72);
export const registerSchema = z.object({ shopName: z.string().trim().min(2).max(80), username, password });
export const loginSchema = z.object({ username: z.string().trim().min(1), password: z.string().min(1) });
export const refreshSchema = z.object({ refreshToken: z.string().min(10) });
export const staffSchema = z.object({ username, password });
