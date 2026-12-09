import {z} from "zod"


export const emailSchema = z.object({
    userName: z.string().min(1).max(255),

    email: z.string().email().min(1).max(255),
    verificationCode: z.string().regex(/^\d{6}$/,{
        message:"Verification code must be a 6-digit number."
    }),
});

export type EmailSchema = z.infer<typeof emailSchema>;
