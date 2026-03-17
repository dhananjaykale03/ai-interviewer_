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
    const VAPI_PRIVATE_KEY = Deno.env.get("VAPI_API_KEY");
    const VAPI_PUBLIC_KEY = Deno.env.get("VAPI_PUBLIC_KEY");
    
    if (!VAPI_PRIVATE_KEY || !VAPI_PUBLIC_KEY) {
      return new Response(
        JSON.stringify({ error: "VAPI keys are not configured. Both VAPI_API_KEY (private) and VAPI_PUBLIC_KEY are required." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, role, questions, questionCount, language = "English" } = await req.json();

    if (action === "get-key") {
      // Return the VAPI public key for the web SDK
      return new Response(
        JSON.stringify({ apiKey: VAPI_PUBLIC_KEY }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "create-assistant") {
      // Create a VAPI assistant configured for interviewing
      const langInstruction = language !== "English"
        ? `\n- IMPORTANT: Conduct the ENTIRE interview in ${language}. Ask every question, acknowledgment, clarification, and closing statement only in ${language}. Do not switch to English unless the candidate explicitly asks you to.`
        : "";
      const systemPrompt = `You are an expert AI interviewer conducting a ${role} interview.

Your behavior:
- Ask the candidate one question at a time from the provided list
- Wait for the candidate to finish answering before moving on
- Give brief, encouraging acknowledgment after each answer
- Keep track of which question you're on
- After all questions are answered, thank the candidate and let them know the interview is complete
- Be professional, friendly, and encouraging
- Speak clearly and at a moderate pace
- If the candidate asks for clarification, rephrase the question helpfully${langInstruction}

Here are the ${questionCount} interview questions to ask in order:
${questions.map((q: string, i: number) => `${i + 1}. ${q}`).join("\n")}

Start by introducing yourself and then immediately ask question 1.`;

      const langCode = language === "Hindi" ? "hi" : language === "Marathi" ? "mr" : "en";
      const firstMessage =
        language === "Hindi"
          ? `नमस्ते! मैं आज आपका AI इंटरव्यूअर हूँ। हम ${role} भूमिका के लिए ${questionCount} प्रश्नों पर बात करेंगे। पहला प्रश्न है: ${questions[0]}`
          : language === "Marathi"
            ? `नमस्कार! मी आज तुमचा AI इंटरव्ह्यूअर आहे. आपण ${role} भूमिकेसाठी ${questionCount} प्रश्नांवर चर्चा करू. पहिला प्रश्न आहे: ${questions[0]}`
            : `Hello! I'm your AI interviewer today. We'll be going through ${questionCount} questions for the ${role} position. Take your time with each answer. Let's begin with the first question. ${questions[0]}`;
      const endCallMessage =
        language === "Hindi"
          ? "इंटरव्यू पूरा करने के लिए धन्यवाद! आपका फीडबैक रिपोर्ट अब तैयार किया जा रहा है। अलविदा!"
          : language === "Marathi"
            ? "इंटरव्ह्यू पूर्ण केल्याबद्दल धन्यवाद! तुमचा फीडबॅक रिपोर्ट आता तयार केला जात आहे. निरोप!"
            : "Thank you for completing this interview! Your feedback report is being generated now. Goodbye!";

      const response = await fetch("https://api.vapi.ai/assistant", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${role} Interviewer`,
          model: {
            provider: "openai",
            model: "gpt-4o-mini",
            messages: [{ role: "system", content: systemPrompt }],
          },
          voice: {
            provider: "11labs",
            voiceId: "21m00Tcm4TlvDq8ikWAM",
            model: "eleven_multilingual_v2",
          },
          firstMessage,
          transcriber: {
            provider: "deepgram",
            model: "nova-2",
            language: langCode,
          },
          endCallMessage,
          silenceTimeoutSeconds: 30,
          maxDurationSeconds: 3600,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("VAPI create assistant error:", response.status, errorText);
        return new Response(
          JSON.stringify({ error: `Failed to create VAPI assistant [${response.status}]: ${errorText}` }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const assistant = await response.json();
      return new Response(
        JSON.stringify({ assistantId: assistant.id }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("vapi-connect error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
