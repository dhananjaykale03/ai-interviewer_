import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import aiAvatarImg from "@/assets/ai-avatar.png";
import userAvatarImg from "@/assets/user-avatar.png";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface Message {
  role: "ai" | "user";
  text: string;
}

interface AgentProps {
  userName: string;
  userId?: string;
  type: "generate" | "interview";
  questions?: string[];
  questionCount?: number;
  role?: string;
  language?: string;
}

const Agent = ({
  userName,
  userId,
  type,
  questions: providedQuestions,
  questionCount = 5,
  role = "Software Engineering",
  language = "English",
}: AgentProps) => {
  const navigate = useNavigate();
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [vapiInstance, setVapiInstance] = useState<any>(null);
  const [useVoice, setUseVoice] = useState(true);
  const chatRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const answersRef = useRef<string[]>([]);
  const dbInterviewIdRef = useRef<string | null>(null);
  const completionStartedRef = useRef(false);

  const interviewQuestions = providedQuestions && providedQuestions.length > 0
    ? providedQuestions.slice(0, questionCount)
    : [];

  const totalQuestions = interviewQuestions.length;

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const addAiMessage = useCallback((text: string) => {
    setIsSpeaking(true);
    setMessages((prev) => [...prev, { role: "ai", text }]);
    setTimeout(() => setIsSpeaking(false), 2000);
  }, []);

  // Save interview to DB
  const createInterviewInDB = async () => {
    if (!userId) return null;
    const { data, error } = await supabase
      .from("interviews")
      .insert({
        user_id: userId,
        role,
        type,
        questions: interviewQuestions as any,
        answers: [] as any,
        completed: false,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Failed to create interview:", error);
      return null;
    }
    return data.id;
  };

  // Complete interview and generate feedback
  const completeInterview = async () => {
    if (completionStartedRef.current) return;
    completionStartedRef.current = true;

    const interviewId = dbInterviewIdRef.current;
    const answers = answersRef.current;

    if (!interviewId || !userId) {
      toast.error("Interview session not found. Please start again.");
      navigate("/interview");
      return;
    }

    const isCompleted = totalQuestions > 0 && answers.length >= totalQuestions;

    const { error: interviewUpdateError } = await supabase
      .from("interviews")
      .update({ answers: answers as any, completed: isCompleted, updated_at: new Date().toISOString() })
      .eq("id", interviewId)
      .eq("user_id", userId);

    if (interviewUpdateError) {
      console.error("Failed to update interview:", interviewUpdateError);
      toast.error("Failed to save interview results.");
      navigate("/history");
      return;
    }

    if (!isCompleted) {
      toast.error("Interview ended before all questions were completed.");
      navigate("/history");
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke("generate-feedback", {
        body: { role, questions: interviewQuestions, answers, language },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      if (data) {
        const { data: existingRows, error: findError } = await supabase
          .from("feedback")
          .select("id")
          .eq("interview_id", interviewId)
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(1);

        if (findError) throw findError;

        const payload = {
          interview_id: interviewId,
          user_id: userId,
          total_score: data.totalScore || 0,
          category_scores: data.categoryScores || [],
          strengths: data.strengths || [],
          areas_for_improvement: data.areasForImprovement || [],
          final_assessment: data.finalAssessment || "",
          question_feedback: data.questionFeedback || [],
        } as any;

        if (existingRows && existingRows.length > 0) {
          const { error: updateFeedbackError } = await supabase
            .from("feedback")
            .update(payload)
            .eq("id", existingRows[0].id)
            .eq("user_id", userId);

          if (updateFeedbackError) throw updateFeedbackError;
        } else {
          const { error: insertFeedbackError } = await supabase.from("feedback").insert(payload);
          if (insertFeedbackError) throw insertFeedbackError;
        }
      }

      navigate(`/feedback/${interviewId}`);
    } catch (err) {
      console.error("Feedback generation error:", err);
      toast.error("Failed to generate feedback. Please try again shortly.");
      navigate(`/feedback/${interviewId}`);
    }
  };

  // Initialize VAPI voice call
  const startVapiCall = async () => {
    try {
      setCallStatus(CallStatus.CONNECTING);

      const interviewId = await createInterviewInDB();
      dbInterviewIdRef.current = interviewId;

      const { data: keyData, error: keyError } = await supabase.functions.invoke("vapi-connect", {
        body: { action: "get-key" },
      });

      if (keyError || !keyData?.apiKey) throw new Error("Failed to get VAPI API key");

      const { data: assistantData, error: assistantError } = await supabase.functions.invoke("vapi-connect", {
        body: { action: "create-assistant", role, questions: interviewQuestions, questionCount: totalQuestions, language },
      });

      if (assistantError || !assistantData?.assistantId) throw new Error("Failed to create VAPI assistant");

      const { default: Vapi } = await import("@vapi-ai/web");
      const vapi = new Vapi(keyData.apiKey);
      setVapiInstance(vapi);

      vapi.on("speech-start", () => setIsSpeaking(true));
      vapi.on("speech-end", () => setIsSpeaking(false));

      vapi.on("message", (msg: any) => {
        if (msg.type === "transcript") {
          if (msg.role === "assistant" && msg.transcriptType === "final") {
            setMessages((prev) => [...prev, { role: "ai", text: msg.transcript }]);
          } else if (msg.role === "user" && msg.transcriptType === "final") {
            setMessages((prev) => [...prev, { role: "user", text: msg.transcript }]);
            answersRef.current = [...answersRef.current, msg.transcript];
          }
        }
      });

      vapi.on("call-start", () => {
        setCallStatus(CallStatus.ACTIVE);
        toast.success("Voice interview started! Speak naturally.");
      });

      vapi.on("call-end", () => {
        setCallStatus(CallStatus.FINISHED);
        completeInterview();
      });

      vapi.on("error", (err: any) => {
        console.error("VAPI error:", err);
        toast.error("Voice connection error. Switching to text mode.");
        setUseVoice(false);
        setCallStatus(CallStatus.ACTIVE);
        fallbackToText();
      });

      await vapi.start(assistantData.assistantId);
    } catch (err) {
      console.error("VAPI initialization error:", err);
      toast.error("Voice setup failed. Using text mode instead.");
      setUseVoice(false);
      fallbackToText();
    }
  };

  const fallbackToText = async () => {
    setCallStatus(CallStatus.ACTIVE);

    if (!dbInterviewIdRef.current) {
      const interviewId = await createInterviewInDB();
      dbInterviewIdRef.current = interviewId;
    }

    const localizedIntro =
      language === "Hindi"
        ? `नमस्ते ${userName}! ${role} इंटरव्यू में आपका स्वागत है। मैं आपसे ${totalQuestions} प्रश्न पूछूँगा। हर उत्तर आराम से दीजिए। चलिए शुरू करते हैं!`
        : language === "Marathi"
          ? `नमस्कार ${userName}! तुमच्या ${role} इंटरव्ह्यूमध्ये स्वागत आहे. मी तुम्हाला ${totalQuestions} प्रश्न विचारणार आहे. प्रत्येक उत्तर शांतपणे द्या. चला, सुरुवात करूया!`
          : `Hello ${userName}! Welcome to your ${role} interview session. I'll be asking you ${totalQuestions} questions. Take your time to think before answering. Let's begin!`;

    addAiMessage(localizedIntro);

    setTimeout(() => {
      const firstQuestionLabel = language === "Hindi"
        ? `प्रश्न 1 / ${totalQuestions}`
        : language === "Marathi"
          ? `प्रश्न 1 / ${totalQuestions}`
          : `Question 1 of ${totalQuestions}`;
      addAiMessage(`${firstQuestionLabel}: ${interviewQuestions[0]}`);
    }, 2500);
  };

  const handleCall = () => {
    if (useVoice) {
      startVapiCall();
    } else {
      setCallStatus(CallStatus.CONNECTING);
      setTimeout(() => fallbackToText(), 1000);
    }
  };

  const handleSendAnswer = () => {
    if (!userInput.trim() || callStatus !== CallStatus.ACTIVE || useVoice) return;

    const answer = userInput.trim();
    setMessages((prev) => [...prev, { role: "user", text: answer }]);
    setUserInput("");
    answersRef.current = [...answersRef.current, answer];

    const nextIdx = currentQuestionIdx + 1;

    if (nextIdx < totalQuestions) {
      setTimeout(() => {
        const feedbacks =
          language === "Hindi"
            ? [
                "धन्यवाद। अब मैं अगला प्रश्न पूछता हूँ।",
                "अच्छा उत्तर। चलिए अगले प्रश्न पर बढ़ते हैं।",
                "रोचक जवाब। अब अगला प्रश्न लेते हैं।",
                "बहुत बढ़िया। आगे बढ़ते हैं।",
                "ठीक है, अब अगला प्रश्न।",
              ]
            : language === "Marathi"
              ? [
                  "धन्यवाद. आता पुढचा प्रश्न घेऊया.",
                  "छान उत्तर. पुढे जाऊया.",
                  "रंजक उत्तर. आता पुढचा प्रश्न.",
                  "खूप छान. पुढे सुरू ठेवूया.",
                  "ठीक आहे, आता पुढचा प्रश्न.",
                ]
              : [
                  "Thank you for that answer. Let me continue with the next question.",
                  "Interesting response. Let's move on.",
                  "Good answer! Here's the next question.",
                  "I appreciate the detail. Moving forward.",
                  "That's a solid response. Let's continue.",
                ];
        addAiMessage(feedbacks[nextIdx % feedbacks.length]);

        setTimeout(() => {
          setCurrentQuestionIdx(nextIdx);
          const nextQuestionLabel = language === "Hindi"
            ? `प्रश्न ${nextIdx + 1} / ${totalQuestions}`
            : language === "Marathi"
              ? `प्रश्न ${nextIdx + 1} / ${totalQuestions}`
              : `Question ${nextIdx + 1} of ${totalQuestions}`;
          addAiMessage(`${nextQuestionLabel}: ${interviewQuestions[nextIdx]}`);
        }, 1500);
      }, 1000);
    } else {
      setTimeout(() => {
        addAiMessage(
          language === "Hindi"
            ? "बहुत बढ़िया! इंटरव्यू पूरा हो गया है। आपके उत्तरों के लिए धन्यवाद। अब आपका फीडबैक रिपोर्ट तैयार किया जा रहा है..."
            : language === "Marathi"
              ? "उत्तम! इंटरव्ह्यू पूर्ण झाला आहे. तुमच्या उत्तरांसाठी धन्यवाद. आता तुमचा फीडबॅक रिपोर्ट तयार केला जात आहे..."
              : "Excellent! That concludes our interview session. Thank you for your thoughtful responses. Generating your feedback report..."
        );
        setTimeout(() => {
          setCallStatus(CallStatus.FINISHED);
          completeInterview();
        }, 2500);
      }, 1000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendAnswer();
    }
  };

  const handleDisconnect = () => {
    if (vapiInstance) {
      vapiInstance.stop();
      setVapiInstance(null);
    }
    setCallStatus(CallStatus.FINISHED);
    completeInterview();
  };

  const toggleSpeechRecognition = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      toast.error("Speech recognition not supported in this browser");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === "Hindi" ? "hi-IN" : language === "Marathi" ? "mr-IN" : "en-US";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setUserInput(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-6"
    >
      {/* Voice mode indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {useVoice ? (
            <span className="flex items-center gap-2 text-sm text-green-400">
              <Phone size={14} /> Voice Mode Active
            </span>
          ) : (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <PhoneOff size={14} /> Text Mode
            </span>
          )}
        </div>
        {callStatus === CallStatus.INACTIVE && (
          <button
            onClick={() => setUseVoice(!useVoice)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors underline"
          >
            Switch to {useVoice ? "text" : "voice"} mode
          </button>
        )}
      </div>

      {/* Top: AI + User cards */}
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar-container">
            <img src={aiAvatarImg} alt="AI Interviewer" className="object-cover w-[65px] h-[54px] relative z-10" />
            <AnimatePresence>
              {isSpeaking && (
                <motion.span
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.6 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="animate-speak"
                />
              )}
            </AnimatePresence>
          </div>
          <h3 className="text-center neon-gradient-text mt-4 font-display">AI Interviewer</h3>
          <p className="text-sm text-muted-foreground text-center">
            {useVoice ? "🎙️ Voice-Powered by VAPI" : "Text Mode"}
          </p>

          {callStatus === CallStatus.ACTIVE && (
            <div className="flex items-center gap-1 mt-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-full neon-gradient-bg"
                  animate={{ height: isSpeaking ? [8, Math.random() * 28 + 8, 8] : 8 }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                />
              ))}
            </div>
          )}

          {callStatus === CallStatus.ACTIVE && !useVoice && (
            <div className="mt-2 text-xs text-muted-foreground">
              Question {Math.min(currentQuestionIdx + 1, totalQuestions)} of {totalQuestions}
            </div>
          )}

          {callStatus === CallStatus.ACTIVE && useVoice && (
            <div className="mt-2 text-xs text-muted-foreground">
              {role} Interview • {totalQuestions} questions
            </div>
          )}
        </div>

        {/* User card */}
        <div className="glass-card flex-1 sm:basis-1/2 w-full min-h-[400px] max-md:hidden flex flex-col gap-4 justify-center items-center p-8">
          <div className="w-[120px] h-[120px] rounded-full overflow-hidden border-2 border-border/50">
            <img src={userAvatarImg} alt="User" className="object-cover w-full h-full" />
          </div>
          <h3 className="text-foreground mt-2 font-display">{userName}</h3>
          <p className="text-sm text-muted-foreground">Candidate</p>
          {callStatus === CallStatus.ACTIVE && useVoice && (
            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
              <Mic size={12} /> Microphone Active — Speak naturally
            </p>
          )}
        </div>
      </div>

      {/* Chat transcript */}
      {messages.length > 0 && (
        <div ref={chatRef} className="glass-card p-4 max-h-[300px] overflow-y-auto flex flex-col gap-3 neon-gradient-border">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-3 items-start",
                msg.role === "user" && "flex-row-reverse"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full overflow-hidden shrink-0 border",
                msg.role === "ai" ? "border-primary/30" : "border-border/50"
              )}>
                <img
                  src={msg.role === "ai" ? aiAvatarImg : userAvatarImg}
                  alt={msg.role}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className={cn(
                "px-4 py-2.5 rounded-2xl text-sm max-w-[80%]",
                msg.role === "ai"
                  ? "bg-secondary/50 text-foreground rounded-tl-sm"
                  : "neon-gradient-bg text-primary-foreground rounded-tr-sm"
              )}>
                {msg.text}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Input area when active (text mode only) */}
      {callStatus === CallStatus.ACTIVE && !useVoice && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-3 flex items-center gap-3"
        >
          <button
            onClick={toggleSpeechRecognition}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all",
              isListening ? "neon-gradient-bg glow-purple" : "bg-secondary/50 hover:bg-secondary"
            )}
          >
            {isListening ? <Mic size={18} className="text-primary-foreground" /> : <MicOff size={18} className="text-muted-foreground" />}
          </button>
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={language === "Hindi" ? "अपना उत्तर यहाँ लिखें... (भेजने के लिए Enter दबाएँ)" : language === "Marathi" ? "तुमचे उत्तर येथे लिहा... (पाठवण्यासाठी Enter दाबा)" : "Type your answer here... (Press Enter to send)"}
            className="flex-1 bg-transparent text-foreground text-sm placeholder:text-muted-foreground outline-none resize-none min-h-[40px] max-h-[100px]"
            rows={1}
          />
          <button
            onClick={handleSendAnswer}
            disabled={!userInput.trim()}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all",
              userInput.trim() ? "neon-gradient-bg glow-purple cursor-pointer" : "bg-secondary/30 cursor-not-allowed"
            )}
          >
            <Send size={16} className="text-primary-foreground" />
          </button>
        </motion.div>
      )}

      {/* Controls */}
      <div className="flex justify-center">
        {callStatus !== CallStatus.ACTIVE ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn("btn-call relative", callStatus === CallStatus.CONNECTING && "animate-pulse-glow")}
            onClick={handleCall}
            disabled={callStatus === CallStatus.CONNECTING || callStatus === CallStatus.FINISHED}
          >
            {callStatus === CallStatus.INACTIVE
              ? useVoice ? "🎙️ Start Voice Interview" : "Start Interview"
              : callStatus === CallStatus.CONNECTING
                ? "Connecting..."
                : "Interview Complete"}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-disconnect"
            onClick={handleDisconnect}
          >
            End Interview
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export default Agent;
