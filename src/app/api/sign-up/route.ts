import {users} from "../../../db/schema/user";
import {registerUserSchema } from "@/src/lib/validations/users";
import {NextResponse} from "next/server";
import {db} from "../../../db";  
import bcrypt from "bcryptjs";
import {VerificationEmail} from "../../../../email/email"
import {eq} from "drizzle-orm";
import { generateVerificationCode } from "@/src/lib/utils/generateVerificationCode";



//register user / sign up
export async function POST(request: Request) {
    let createdUserId: number | undefined;
    try{
        const body = await request.json();
        const validation = registerUserSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({ error: validation.error.issues }, { status: 400 });
        }

        
        const { name, email, password } = validation.data;


        //check existing user
        const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1).execute();
        if(existingUser.length > 0) {
            console.info("Sign-up rejected because the email is already registered.");
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const verificationCode = generateVerificationCode();
        const verifyCodeExpiry = new Date(Date.now() + 10 * 60 * 1000);
       
        const hashedPassword = await bcrypt.hash(password, 10);

        const [insertedUser] = await db
            .insert(users)
            .values({name, email, password: hashedPassword, verifyCode: verificationCode, verifyCodeExpiry})
            .returning({ id: users.id })
            .execute();
        if (!insertedUser) {
            throw new Error("Account insert returned no user");
        }
        createdUserId = insertedUser.id;

        const emailResponse = await VerificationEmail({email, userName: name, verificationCode});
        if (!emailResponse.ok) {
            await db.delete(users).where(eq(users.id, insertedUser.id)).execute();
            console.error("Verification email could not be sent:", await emailResponse.text());
            return NextResponse.json(
                { error: "We couldn't send the verification email. Please try signing up again." },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            userId: insertedUser.id,
            email,
            message: "Verification email sent",
        }, { status: 201 });
    }
    catch(error) {
        if (createdUserId !== undefined) {
            try {
                await db.delete(users).where(eq(users.id, createdUserId)).execute();
            } catch (cleanupError) {
                console.error("Could not clean up account after email failure:", cleanupError);
            }
        }
        console.error("Error inserting user:", error);
        return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
    }
} 

