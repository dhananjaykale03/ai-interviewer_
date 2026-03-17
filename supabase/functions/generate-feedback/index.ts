import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { role, questions, answers, language = "English" } = await req.json();

    if (!questions?.length || !answers?.length) {
      return new Response(
        JSON.stringify({ error: "Questions and answers are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build Q&A pairs
    const qaPairs = questions.map((q: string, i: number) => {
      const answer = answers[i] || "(No answer provided)";
      return `Q${i + 1}: ${q}\nA${i + 1}: ${answer}`;
    }).join("\n\n");

    const systemPrompt = `You are an expert interview coach and evaluator. Analyze the following interview transcript and provide detailed, actionable feedback. IMPORTANT: Write ALL feedback text (comments, strengths, improvements, assessment, improved answers) in ${language} language.

You MUST respond using the "generate_feedback" tool/function provided. Do not respond with plain text.`;

    const userPrompt = `Role: ${role}
Number of questions answered: ${answers.length} out of ${questions.length}

Interview Transcript:
${qaPairs}

Evaluate the candidate's performance thoroughly. Be specific about what was good and what needs improvement. Reference actual answers when possible.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_feedback",
              description: "Generate structured interview feedback with scores and actionable insights",
              parameters: {
                type: "object",
                properties: {
                  totalScore: {
                    type: "number",
                    description: "Overall score from 0-100 based on the entire interview performance"
                  },
                  categoryScores: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "Category name (e.g. Communication Skills, Technical Knowledge, Problem Solving, Confidence & Clarity, Cultural Fit)" },
                        score: { type: "number", description: "Score from 0-100" },
                        comment: { type: "string", description: "Specific feedback for this category referencing the candidate's actual answers" }
                      },
                      required: ["name", "score", "comment"],
                      additionalProperties: false
                    },
                    description: "Exactly 5 category scores"
                  },
                  strengths: {
                    type: "array",
                    items: { type: "string" },
                    description: "3-5 specific strengths observed in the interview, referencing actual answers"
                  },
                  areasForImprovement: {
                    type: "array",
                    items: { type: "string" },
                    description: "3-5 specific, actionable areas for improvement with concrete suggestions"
                  },
                  finalAssessment: {
                    type: "string",
                    description: "A comprehensive 3-4 sentence assessment of the candidate's overall performance"
                  },
                  questionFeedback: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        question: { type: "string" },
                        score: { type: "number", description: "Score 0-100 for this specific answer" },
                        feedback: { type: "string", description: "Specific feedback for this answer" },
                        improvedAnswer: { type: "string", description: "A brief suggestion of what a stronger answer would include" }
                      },
                      required: ["question", "score", "feedback", "improvedAnswer"],
                      additionalProperties: false
                    },
                    description: "Per-question feedback for each answered question"
                  }
                },
                required: ["totalScore", "categoryScores", "strengths", "areasForImprovement", "finalAssessment", "questionFeedback"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "generate_feedback" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error [${response.status}]`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response:", JSON.stringify(data));
      throw new Error("AI did not return structured feedback");
    }

    const feedback = JSON.parse(toolCall.function.arguments);

    return new Response(
      JSON.stringify({
        ...feedback,
        id: `f-${Date.now()}`,
        createdAt: new Date().toISOString(),
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("generate-feedback error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
