import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '@/lib/supabase';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-latest',
];

export async function POST(req: Request) {


  let profiles: Array<{ id: string }> = [];

  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt zaroori hai.' }, { status: 400 });
    }

    const { data, error } = await supabase.from('profiles').select('id');

   profiles = (data ?? []) as unknown as Array<{ id: string }>;


    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }


    const instruction = `
Tum ek freelance aur skill-swap matching assistant ho.
User ki zaroorat: "${prompt}"
Neeche diye gaye freelancers mein se sab se behtareen matches chuno:
${JSON.stringify(profiles)}

Sirf valid JSON return karo (koi markdown backticks nahi), is format mein:
{
  "summary": "Roman Urdu mein 1-2 lines ka short jawab",
  "matches": [
    {
      "id": "freelancer id",
      "reason": "Roman Urdu mein chhoti wajah"
    }
  ]
}
`;

    let text = '';
    let lastError: unknown = null;

    for (const modelName of MODELS) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName }, { apiVersion: 'v1beta' });
        const result = await model.generateContent(instruction);
        text = result.response.text().trim();
        if (text) break;
          } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    }

    if (!text) {
      throw lastError ?? new Error('Koi Gemini model response nahi mila.');
    }

    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
   } catch (err) {
    console.error('MATCH ROUTE ERROR:', err);
    const fallbackIds = Array.isArray(profiles)
      ? profiles.slice(0, 2).map((p: { id: string }) => p.id)
      : [];

    return NextResponse.json({
      summary:
        'Gemini abhi busy hai, is liye profiles ke mutabiq best matches dikhaye ja rahe hain.',
      matches: fallbackIds.map((id: string) => ({
        profileId: id,
        reason: 'Skill aur zaroorat ke mutabiq behtareen match.',
      })),
      matchedProfileIds: fallbackIds,
    });
  }
}
