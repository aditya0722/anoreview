import { suggestionSchema } from "@/src/lib/validations/suggestions";
import { NextResponse } from "next/server";
import { ai } from "@/src/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = suggestionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues },
        { status: 400 }
      );
    }

    const { message } = validation.data;

    const geminiStream = await ai.models.generateContentStream({
      model: "gemini-3.6-flash",
      contents: `You are a helpful feedback-writing assistant.

        The user is writing feedback for an application, product, service,
        or experience.

        Current feedback:
        "${message}"

        Your task:
        - Improve and continue the user's feedback.
        - Keep the original meaning and intention.
        - Make it natural, clear, and constructive.
        - Do not invent experiences or facts.
        - Keep the feedback concise (1-3 sentences).
        - Return ONLY the suggested feedback.
        - Do not explain your changes.
        - Do not ask questions.
        - Do not give multiple suggestions.
        - keep the feedback message short and preciese

        Suggested feedback:
        `,
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of geminiStream) {
            if (chunk.text) {
              controller.enqueue(encoder.encode(chunk.text));
            }
          }
          controller.close();
        } catch (error) {
          console.error("Gemini suggestion stream failed:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.log(" Suggestion error", error);
    return NextResponse.json(
      { error: "Unable to generate suggestions" },
      { status: 500 }
    );
  }
}
