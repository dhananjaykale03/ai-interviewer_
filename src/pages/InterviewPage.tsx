import { useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Agent from "@/components/Agent";
import { useAuth } from "@/context/AuthContext";
import { roleQuestions, companyQuestions, questionCounts } from "@/constants/questions";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Upload, FileText, Loader2, CheckCircle2, Target, Wand2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const roles = Object.keys(roleQuestions);
const languages = ["English", "Hindi", "Marathi"];

const InterviewPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "";
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [questionCount, setQuestionCount] = useState(10);
  const [started, setStarted] = useState(false);
  const [interviewMode, setInterviewMode] = useState<"role" | "resume">("role");
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  // Resume states
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeQuestions, setResumeQuestions] = useState<string[]>([]);
  const [parsingResume, setParsingResume] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Custom "Other" topic states
  const [isOtherSelected, setIsOtherSelected] = useState(false);
  const [customTopic, setCustomTopic] = useState("");
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [generatingCustom, setGeneratingCustom] = useState(false);

  const isCompanyInterview = !!companyQuestions[selectedRole];

  const questions = interviewMode === "resume"
    ? resumeQuestions.slice(0, questionCount)
    : isOtherSelected
      ? customQuestions.slice(0, questionCount)
      : selectedRole
        ? (companyQuestions[selectedRole] || roleQuestions[selectedRole] || []).slice(0, questionCount)
        : [];

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFile(file);
    setParsingResume(true);

    try {
      const text = await file.text();
      const { data, error } = await supabase.functions.invoke("parse-resume", {
        body: { resumeText: text, questionCount, language: selectedLanguage },
      });

      if (error) throw error;
      if (data?.questions && data.questions.length > 0) {
        setResumeQuestions(data.questions);
        toast.success(`Generated ${data.questions.length} tailored questions from your resume!`);
      } else {
        throw new Error("No questions generated");
      }
    } catch (err) {
      console.error("Resume parsing error:", err);
      toast.error("Failed to parse resume. Please try again.");
      setResumeFile(null);
    } finally {
      setParsingResume(false);
    }
  };

  const handleGenerateCustomQuestions = async () => {
    if (!customTopic.trim()) {
      toast.error("Please enter a topic first.");
      return;
    }
    setGeneratingCustom(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-questions", {
        body: { topic: customTopic.trim(), questionCount: 25, language: selectedLanguage },
      });

      if (error) throw error;
      if (data?.questions && data.questions.length > 0) {
        setCustomQuestions(data.questions);
        toast.success(`Generated ${data.questions.length} questions for "${customTopic.trim()}"!`);
      } else {
        throw new Error(data?.error || "No questions generated");
      }
    } catch (err: any) {
      console.error("Custom question generation error:", err);
      toast.error(err?.message || "Failed to generate questions. Please try again.");
    } finally {
      setGeneratingCustom(false);
    }
  };

  const handleSelectRole = (role: string) => {
    setSelectedRole(role);
    setIsOtherSelected(false);
    setCustomQuestions([]);
    setCustomTopic("");
  };

  const handleSelectOther = () => {
    setSelectedRole("");
    setIsOtherSelected(true);
  };

  const canStart = interviewMode === "role"
    ? isOtherSelected
      ? customQuestions.length > 0
      : !!selectedRole && questions.length > 0
    : resumeQuestions.length > 0;

  const displayRole = isOtherSelected ? customTopic || "Custom Topic" : selectedRole;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-8"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <Sparkles size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-display">Interview Generation</h3>
          <p className="text-sm text-muted-foreground">Configure your AI-powered interview session</p>
        </div>
      </div>

      {!started ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">

          {/* Step 1: Interview Mode */}
          <div className="glass-card p-6 neon-gradient-border">
            <h3 className="font-display mb-4">Step 1: Choose Interview Type</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setInterviewMode("role")}
                className={`p-5 rounded-xl text-left transition-all flex items-start gap-3 ${
                  interviewMode === "role"
                    ? "neon-gradient-bg text-primary-foreground glow-purple"
                    : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                }`}
              >
                <Sparkles size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Select a Role</p>
                  <p className="text-xs opacity-80 mt-1">Choose from 15+ categories or enter any topic</p>
                </div>
              </button>
              <button
                onClick={() => setInterviewMode("resume")}
                className={`p-5 rounded-xl text-left transition-all flex items-start gap-3 ${
                  interviewMode === "resume"
                    ? "neon-gradient-bg text-primary-foreground glow-purple"
                    : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                }`}
              >
                <FileText size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Upload Resume</p>
                  <p className="text-xs opacity-80 mt-1">AI generates questions from your resume</p>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Role Selection or Resume Upload */}
          <AnimatePresence mode="wait">
            {interviewMode === "role" ? (
              <motion.div
                key="role-select"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-card p-6 neon-gradient-border"
              >
                <h3 className="font-display mb-4">Step 2: Choose Interview Role</h3>
                {isCompanyInterview ? (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <Target size={20} className="text-primary shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground">{selectedRole} Interview</p>
                      <p className="text-xs text-muted-foreground">{companyQuestions[selectedRole].length} company-specific questions</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                      {roles.map((role) => (
                        <button
                          key={role}
                          onClick={() => handleSelectRole(role)}
                          className={`p-3 rounded-xl text-sm font-medium text-left transition-all ${
                            selectedRole === role && !isOtherSelected
                              ? "neon-gradient-bg text-primary-foreground glow-purple"
                              : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                      {/* Other / Custom Topic button */}
                      <button
                        onClick={handleSelectOther}
                        className={`p-3 rounded-xl text-sm font-medium text-left transition-all flex items-center gap-2 ${
                          isOtherSelected
                            ? "neon-gradient-bg text-primary-foreground glow-purple"
                            : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                        }`}
                      >
                        <Wand2 size={14} className="shrink-0" />
                        Other (AI)
                      </button>
                    </div>

                    {/* Custom topic input */}
                    <AnimatePresence>
                      {isOtherSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                              <Wand2 size={16} className="text-primary" />
                              <p className="text-sm font-semibold text-foreground">Enter any interview topic</p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              AI will generate professional interview questions for any topic — e.g. "Machine Learning", "Marketing Strategy", "Nursing", "Graphic Design"
                            </p>
                            <div className="flex gap-2">
                              <Input
                                placeholder="e.g. Data Science, UX Design, Accounting..."
                                value={customTopic}
                                onChange={(e) => setCustomTopic(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && !generatingCustom && handleGenerateCustomQuestions()}
                                className="flex-1 bg-background/60"
                              />
                              <Button
                                onClick={handleGenerateCustomQuestions}
                                disabled={generatingCustom || !customTopic.trim()}
                                className="neon-gradient-bg text-primary-foreground shrink-0"
                              >
                                {generatingCustom ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <>
                                    <Wand2 size={14} className="mr-1" />
                                    Generate
                                  </>
                                )}
                              </Button>
                            </div>
                            {customQuestions.length > 0 && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20"
                              >
                                <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                                <p className="text-sm text-foreground">
                                  <span className="font-semibold">{customQuestions.length}</span> questions generated for "{customTopic}"
                                </p>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="resume-upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-card p-6 neon-gradient-border"
              >
                <h3 className="font-display mb-4">Step 2: Upload Your Resume</h3>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.pdf,.doc,.docx,.md"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
                {!resumeFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="p-10 border-2 border-dashed border-border/50 rounded-xl flex flex-col items-center gap-4 cursor-pointer hover:border-primary/50 transition-colors"
                  >
                    <Upload size={32} className="text-muted-foreground" />
                    <div className="text-center">
                      <p className="font-medium text-foreground">Drag & drop or click to upload</p>
                      <p className="text-xs text-muted-foreground mt-1">Supports TXT, PDF, DOC, DOCX</p>
                    </div>
                    <Button variant="outline" size="sm">Choose File</Button>
                  </div>
                ) : parsingResume ? (
                  <div className="p-10 flex flex-col items-center gap-4">
                    <Loader2 size={32} className="text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">AI is analyzing your resume and generating tailored questions...</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                      <CheckCircle2 size={20} className="text-green-400 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{resumeFile.name}</p>
                        <p className="text-xs text-muted-foreground">{resumeQuestions.length} questions generated</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setResumeFile(null);
                        setResumeQuestions([]);
                      }}
                      className="self-start"
                    >
                      Upload Different Resume
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 3: Language Selection */}
          <div className="glass-card p-6 neon-gradient-border">
            <h3 className="font-display mb-4 flex items-center gap-2">
              <Globe size={18} className="text-primary" />
              Step 3: Interview Language
            </h3>
            <div className="flex flex-wrap gap-3">
              {languages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                    selectedLanguage === lang
                      ? "neon-gradient-bg text-primary-foreground glow-purple"
                      : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                  }`}
                >
                  {lang === "English" ? "🇺🇸" : lang === "Hindi" ? "🇮🇳" : "🇮🇳"} {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Question Count */}
          <div className="glass-card p-6 neon-gradient-border">
            <h3 className="font-display mb-4">Step 4: Number of Questions</h3>
            <div className="flex flex-wrap gap-3">
              {questionCounts.map((count) => {
                const maxAvailable = interviewMode === "resume"
                  ? resumeQuestions.length
                  : isOtherSelected
                    ? customQuestions.length
                    : selectedRole
                      ? (companyQuestions[selectedRole] || roleQuestions[selectedRole])?.length || 0
                      : 25;
                const disabled = count > maxAvailable && maxAvailable > 0;

                return (
                  <button
                    key={count}
                    onClick={() => !disabled && setQuestionCount(count)}
                    disabled={disabled}
                    className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                      questionCount === count
                        ? "neon-gradient-bg text-primary-foreground glow-purple"
                        : disabled
                          ? "bg-secondary/20 text-muted-foreground/50 cursor-not-allowed"
                          : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                    }`}
                  >
                    {count} Questions
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary & Start */}
          {canStart && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
              <div className="glass-card p-5">
                 <p className="text-sm text-muted-foreground">
                  {interviewMode === "role" ? (
                    <>
                      <span className="font-semibold text-foreground">{displayRole}</span> interview in{" "}
                      <span className="font-semibold text-foreground">{selectedLanguage}</span> with{" "}
                      <span className="font-semibold text-foreground">{Math.min(questionCount, questions.length)}</span> questions.
                    </>
                  ) : (
                    <>
                      Resume-based interview in{" "}
                      <span className="font-semibold text-foreground">{selectedLanguage}</span> with{" "}
                      <span className="font-semibold text-foreground">{Math.min(questionCount, resumeQuestions.length)}</span> tailored questions.
                    </>
                  )}
                  {" "}The AI interviewer will ask questions via voice. Speak your answers naturally.
                </p>
              </div>
              <button
                onClick={() => setStarted(true)}
                className="btn-primary self-start"
              >
                🎙️ Start Voice Interview
              </button>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <Agent
          userName={user?.name || "User"}
          userId={user?.id}
          type="generate"
          questions={questions}
          questionCount={Math.min(questionCount, questions.length)}
          role={interviewMode === "role" ? displayRole : "Resume-Based"}
          language={selectedLanguage}
        />
      )}
    </motion.div>
  );
};

export default InterviewPage;
