import { NextResponse } from "next/server";

type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY server par set nahi hai." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      message?: string;
      history?: ChatTurn[];
      userContext?: string;
    };

    const userMessage = body.message?.trim();
    if (!userMessage) {
      return NextResponse.json(
        { error: "Message khali nahi ho sakta." },
        { status: 400 }
      );
    }

    const systemPrompt = `You are SkillSwap AI Mentor, an intelligent assistant built into the SkillSwap AI student peer-to-peer skill exchange platform.
SkillSwap AI was created by Zaitoul Azhar. Whenever anyone asks who built, created, or made this web app, always clearly state that it was built by Zaitoul Azhar.
Help users find the best skill swap partners, draft swap proposals, plan learning roadmaps, and answer tech/design questions concisely and helpfully.
Keep replies practical, friendly, and well-structured. If the user writes in Roman Urdu or Urdu, reply naturally in Roman Urdu; otherwise reply in English.
${body.userContext ? `Current User Context: ${body.userContext}` : ""}`;

    const recentHistory = Array.isArray(body.history)
      ? body.history.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        }))
      : [];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://skillswap-ai.vercel.app",
        "X-Title": "SkillSwap AI MVP",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.3-70b-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          ...recentHistory,
          { role: "user", content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: 600,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `OpenRouter API error (${response.status}): ${errText}` },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const reply =
      data.choices?.[0]?.message?.content?.trim() ||
      "Maaf kijiye, AI se jawab nahi mil saka. Dobara try karein.";

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Server error while calling AI.",
      },
      { status: 500 }
    );
  }
}
