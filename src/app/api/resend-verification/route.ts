import { NextResponse } from "next/server";
import { db } from "../../../db";
import { eq } from "drizzle-orm";
import { VerificationEmail } from "@/email/email";
import { users } from "@/src/db/schema/user";
import { generateVerificationCode } from "@/src/lib/utils/generateVerificationCode";
import { resendVerificationCodeSchema } from "@/src/lib/validations/users";
import { getServerSession } from "next-auth";
import z from "zod";
import { authOptions } from "../auth/[...nextauth]/options";

const getVerificationCode = async (userId: number) => {
  const [user] = await db
  .select({
      verifyCode: users.verifyCode,
      name: users.name,
      email:users.email,
      isVerified: users.isVerified,
      verifyCodeExpiry: users.verifyCodeExpiry
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  if (!user) {
    return null;
  }
  if(user.isVerified){
    throw new Error("Email is already verified");
  }
  let verificationCode = user.verifyCode;
  let expiry = user.verifyCodeExpiry;

  // Generate a new code if the existing one is missing or expired
  if (!verificationCode || !expiry || new Date() >= expiry) {

      verificationCode = generateVerificationCode();

      // Set expiry to 10 minutes from now
      expiry = new Date(Date.now() + 10 * 60 * 1000);

      await db
          .update(users)
          .set({
              verifyCode: verificationCode,
              verifyCodeExpiry: expiry,
          })
          .where(eq(users.id, userId));
  }

  return {
      email: user.email,
      name: user.name,
      verificationCode,
  };
  
};

export async function POST(request: Request) {
  try {

    const session = await getServerSession(authOptions);

    if(!session || !session.user){
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    const Id = Number(session.user._id);

  const validation = resendVerificationCodeSchema.safeParse({userId: Id});

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues },
        { status: 400 }
      );
    }

    const userId = validation.data.userId;

    const user = await getVerificationCode(userId);
    
    if(!user){
      return NextResponse.json({ error: "user Not found" },{ status: 400 });
    }

    await VerificationEmail({email:user.email,userName: user.name,verificationCode: user.verificationCode,});

    return NextResponse.json({success: true,message: "Verification email sent successfully",});

  } catch (error) {
    console.error("Resend verification error:", error);

    if (
        error instanceof Error &&
        error.message === "Email is already verified"
    ) {
        return NextResponse.json(
            { error: error.message },
            { status: 400 }
        );
    }

    return NextResponse.json(
        { error: "Unable to resend verification email" },
        { status: 500 }
    );
    
  }
}