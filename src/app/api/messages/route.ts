import {messages} from "../../../db/schema/message";
import { selectMessageSchema, insertMessageSchema } from "@/src/lib/validations/message";
import {NextResponse} from "next/server";
import {db} from "../../../db";
import {and, desc, eq} from "drizzle-orm";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import {feedback} from "../../../db/schema/feedback";
//get messages from user 
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if(!session || !session.user){
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 })
    }
    

    const feedbackIdHeader = request.headers.get("feedbackId");

    const feedbackId = Number(feedbackIdHeader);
    const userId = Number(session.user._id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    if (!Number.isSafeInteger(feedbackId) || feedbackId <= 0) {
      return NextResponse.json({ error: "A valid feedback ID is required" }, { status: 400 });
    }

    const [ownedFeedback] = await db
      .select({ id: feedback.id })
      .from(feedback)
      .where(and(eq(feedback.id, feedbackId), eq(feedback.userId, userId)))
      .execute();

    if (!ownedFeedback) {
      return NextResponse.json({ error: "Feedback form not found" }, { status: 404 });
    }

    const messagesData = await db
      .select()
      .from(messages)
      .where(eq(messages.feedbackId, feedbackId))
      .orderBy(desc(messages.created_at))
      .execute();

    const validatedMessages = selectMessageSchema.array().parse(messagesData);
    return NextResponse.json(validatedMessages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

//Public submission endpoint for feedback forms.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = insertMessageSchema.safeParse({
      message: body?.message,
      feedbackId: body?.feedbackId,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Enter a message with no more than 1000 characters." },
        { status: 400 }
      );
    }

    const [existingFeedback] = await db
      .select({ id: feedback.id })
      .from(feedback)
      .where(eq(feedback.id, validation.data.feedbackId))
      .execute();

    if (!existingFeedback) {
      return NextResponse.json({ error: "Feedback form not found" }, { status: 404 });
    }

    const [createdMessage] = await db
      .insert(messages)
      .values(validation.data)
      .returning({ id: messages.id })
      .execute();

    return NextResponse.json({ id: createdMessage.id }, { status: 201 });
  } catch (error) {
    console.error("Error submitting feedback message:", error);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }
}

