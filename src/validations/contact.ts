import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(254),

  business: z
    .string()
    .trim()
    .min(2, "Please enter your business name")
    .max(150),

  subject: z
    .string()
    .trim()
    .min(3, "Please enter a subject")
    .max(150),

  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters")
    .max(2000),
});

export type ContactFormValues = z.infer<typeof contactSchema>;