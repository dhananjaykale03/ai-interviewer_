import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response(null, { headers: corsHeaders });

  try {
    const { topic, questionCount = 10, language = "English" } = await req.json();

    if (!topic || typeof topic !== "string" || topic.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: "Please provide a valid topic." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const buildQuestionRequest = (strictMode = false, sourceQuestions: string[] = []) => ({
      model: "google/gemini-3-flash-preview",
      messages: strictMode
        ? [
            {
              role: "system",
              content: `Rewrite the interview questions ONLY in ${language}. Use only the natural script used for ${language}. Do NOT include English translations, transliterations, romanized text, Korean/Japanese/Chinese characters, or notes in parentheses. Return only clean interview questions in ${language}.`,
            },
            {
              role: "user",
              content: `Rewrite these questions into clean ${language} only:\n${sourceQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
            },
          ]
        : [
            {
              role: "system",
              content: `You are an expert interview coach. Generate exactly ${questionCount} realistic, professional interview questions for the given topic. The questions should range from beginner to advanced difficulty and cover key concepts, practical scenarios, and problem-solving. IMPORTANT: Generate ALL questions ONLY in ${language}. Use only the native script for ${language}. Do NOT include English translations, transliterations, romanized text, bracketed explanations, or text in any other language/script. Return the questions via the provided tool only.`,
            },
            {
              role: "user",
              content: `Generate ${questionCount} interview questions for: "${topic.trim()}" in ${language} only. No translations. No mixed languages.`,
            },
          ],
      tools: [
        {
          type: "function",
          function: {
            name: "return_questions",
            description: "Return the generated interview questions",
            parameters: {
              type: "object",
              properties: {
                questions: {
                  type: "array",
                  items: { type: "string" },
                  description: "Array of interview questions",
                },
              },
              required: ["questions"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: {
        type: "function",
        function: { name: "return_questions" },
      },
    });

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildQuestionRequest()),
      }
    );

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();

    const parseQuestions = (payload: any) => {
      const functionArgs = payload?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      if (functionArgs) {
        const parsed = JSON.parse(functionArgs);
        return parsed.questions || [];
      }

      const content = payload?.choices?.[0]?.message?.content || "";
      try {
        const match = content.match(/\[[\s\S]*\]/);
        if (match) return JSON.parse(match[0]);
      } catch {}

      return [];
    };

    const containsUnexpectedScript = (text: string) => /[\u3131-\uD79D\u3040-\u30FF\u4E00-\u9FFF]/u.test(text);
    const hasTranslationLabel = (text: string) => /(Hindi:|Marathi:|English:|translation)/i.test(text);
    const hasTooManyLatinLetters = (text: string) => {
      if (language === "English") return false;
      const latinMatches = text.match(/[A-Za-z]/g) || [];
      return latinMatches.length > Math.max(12, text.length * 0.22);
    };
    const needsRewrite = (items: string[]) =>
      language !== "English" &&
      items.some((question) => containsUnexpectedScript(question) || hasTranslationLabel(question) || hasTooManyLatinLetters(question));

    let questions: string[] = parseQuestions(data);

    if (needsRewrite(questions)) {
      const rewriteResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildQuestionRequest(true, questions)),
      });

      if (rewriteResponse.ok) {
        const rewriteData = await rewriteResponse.json();
        const rewrittenQuestions = parseQuestions(rewriteData);
        if (rewrittenQuestions.length) {
          questions = rewrittenQuestions;
        }
      }
    }

    return new Response(JSON.stringify({ questions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-questions error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
