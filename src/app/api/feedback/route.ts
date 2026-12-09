import {db} from "../../../db";
import {feedback} from "../../../db/schema/feedback";
import {insertFeedbackSchema,selectFeedbackSchema} from "@/src/lib/validations/feedback";
import {NextResponse} from "next/server";
import {eq} from "drizzle-orm";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
//get the feedback from from the user
export async function GET(request: Request) {
    try {
        
         const session = await getServerSession(authOptions);

        if(!session || !session.user){
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 })
        }
        const userId = Number(session.user._id);
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        const feedbackData = await db.select().from(feedback).where(eq(feedback.userId, userId)).execute();
        const validatedFeedback = selectFeedbackSchema.array().parse(feedbackData);
        return NextResponse.json(validatedFeedback);

    } catch (error) {
        console.error("Error fetching feedback:", error);
        return NextResponse.json({ error: "Failed to fetch feedback" }, { status: 500 });
    }
}

//create feedback 
export async function POST(request: Request) {
    try{
        const session = await getServerSession(authOptions);

        if(!session || !session.user){
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 })
        }
        const userId = Number(session.user._id);
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return NextResponse.json({ error: "Invalid session" }, { status: 401 });
        }

        const body = await request.json();
        const validatedBody = insertFeedbackSchema.safeParse({
            title: body?.title,
            userId,
        });
        if (!validatedBody.success) {
            return NextResponse.json(
                { error: "Enter a form title no longer than 255 characters." },
                { status: 400 }
            );
        }

        const [insertedFeedback] = await db
            .insert(feedback)
            .values({
                title: validatedBody.data.title,
                userId,
            })
            .returning()
            .execute();
        return NextResponse.json(insertedFeedback, { status: 201 });
    }   
    catch(error) {
        console.error("Error inserting feedback:", error);
        return NextResponse.json({ error: "Failed to insert feedback" }, { status: 500 });
    }
}
