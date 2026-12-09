import {createInsertSchema,createSelectSchema,createUpdateSchema,} from "drizzle-orm/zod";
import {z} from "zod";
import {users} from "../../db/schema/user";




//register user / sign up

export const registerUserSchema = createInsertSchema(users,{
    name:(schema)=>schema.min(1).max(255),
    email: (schema)=>schema.email().min(1).max(255),
    password: (schema)=>schema.min(8).max(255).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character."),
    
}).pick({
    name:true,
    email:true,
    password:true,
    
});


//select user
export const selectUserSchema = createSelectSchema(users);   

// Update user
export const updateUserSchema = createUpdateSchema(users, {
  name: (schema) => schema.min(1).max(255),
  email: (schema) => schema.email().max(255),
}).pick({
  name: true,
  email: true,
});

//login user 

export const loginUserSchema = z.object({
  email: z.string().email().min(1).max(255),
  password: z.string().min(8).max(255),
});

//verification code schema
export const verificationCodeSchema = z.object({
  userId: z.int().positive(),
  verificationCode: z.string().regex(/^\d{6}$/, "Enter the six-digit verification code."),
});


//resend verification code schema
export const resendVerificationCodeSchema = z.object({
  userId:z.number().int().positive(),

})

export type RegisterUser = z.infer<typeof registerUserSchema>;
export type SelectUser = z.infer<typeof selectUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type VerificationCode = z.infer<typeof verificationCodeSchema>;
