import { db } from "@/src/db";
import { users } from "@/src/db/schema/user";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { verificationCodeSchema } from "@/src/lib/validations/users";
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = verificationCodeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues }, { status: 400 });
    }
    const { userId, verificationCode } = validation.data;

    const [user] = await db.select({
      id: users.id,
      verifyCode: users.verifyCode,
      isVerified: users.isVerified,
       verifyCodeExpiry: users.verifyCodeExpiry
    })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    //if user not found
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    //check if user is already veriffied
    if (user.isVerified) {
      return NextResponse.json({ error: "User is already verified" }, { status: 400 });
    }
    // Check whether expiry exists
    if (!user.verifyCodeExpiry) {
        return NextResponse.json(
            { error: "Verification code expiry not found" },
            { status: 400 }
        );
    }
     // Check whether code has expired
    if (new Date() > user.verifyCodeExpiry) {
        return NextResponse.json(
            { error: "Verification code has expired" },
            { status: 400 }
        );
    }
    //if verification code doent match
    if (user.verifyCode !== verificationCode) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }
    await db.update(users).set({ isVerified: true,  verifyCode: null, verifyCodeExpiry: null,}).where(eq(users.id, userId)).execute();
    return NextResponse.json({ success: true, message: "User verified successfully" });

  }
  catch (error) {
    console.error("Error verifying user:", error);
    return NextResponse.json({ error: "Failed to verify user" }, { status: 500 });
  }
}