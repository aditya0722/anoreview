import {users} from "../../../db/schema/user";
import { loginUserSchema } from "@/src/lib/validations/users";
import {NextResponse} from "next/server";
import {db} from "../../../db";  
import {eq} from "drizzle-orm"; 
import bcrypt from "bcryptjs"; 

//login user
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const validatedBody = loginUserSchema.safeParse(body);
        if (!validatedBody.success) {
            return NextResponse.json({ error: validatedBody.error.issues }, { status: 400 });
        }
        //compare the email and password with the database
        const user = await db.select().from(users).where(eq(users.email, validatedBody.data.email)).execute();
        if (!user) { 

            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const isPasswordValid = await bcrypt.compare(validatedBody.data.password, user[0].password);
        if (!isPasswordValid) {
            return NextResponse.json({ error: "Invalid password" }, { status: 401 });
        }
        // Here you would typically verify the password
        return NextResponse.json(user);
    } catch (error) {
        console.error("Error logging in user:", error);
        return NextResponse.json({ error: "Failed to login user" }, { status: 500 });
    }
}
