import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Upload, Sparkles, CheckCircle2, ArrowRight, AlertCircle,
  User, Briefcase, GraduationCap, Star, TrendingUp, Target, BarChart3, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ResumeAnalysis {
  name: string;
  summary: string;
  experience_years: string;
  current_role: string;
  skills: string[];
  education: string[];
  strengths: string[];
  improvements: string[];
  ats_score: number;
  ats_tips: string[];
  questions: string[];
}

async function extractTextFromPdf(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item: any) => item.str).join(" ");
    pages.push(text);
  }

  return pages.join("\n\n");
}

const ResumePage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      toast({ title: "Invalid file", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 10MB.", variant: "destructive" });
      return;
    }
    setFile(selected);
    setError(null);
  };

  const handleAnalyze = useCallback(async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const resumeText = await extractTextFromPdf(file);

      if (resumeText.trim().length < 20) {
        setError("Could not extract text from the PDF. The file might be image-based or scanned. Please try a text-based PDF.");
        setAnalyzing(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke("parse-resume", {
        body: { resumeText },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      if (!data?.analysis) throw new Error("No analysis returned");

      setAnalysis(data.analysis);
      toast({ title: "Resume analyzed!", description: "Your detailed analysis is ready." });
    } catch (err: any) {
      console.error("Resume analysis error:", err);
      setError(err.message || "Failed to analyze resume. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }, [file]);

  const handleReset = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const scoreColor = (score: number) =>
    score >= 80 ? "text-green-400" : score >= 60 ? "text-yellow-400" : "text-red-400";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <FileText size={18} className="text-white" />
        </div>
        <div>
          <h1 className="font-display text-xl">Resume Analyzer</h1>
          <p className="text-sm text-muted-foreground">Upload your resume for AI-powered analysis and interview prep</p>
        </div>
      </div>

      {/* Upload Area */}
      {!analysis && !analyzing && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 sm:p-10 flex flex-col items-center gap-6 neon-gradient-border">
          <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
          <div
            className="w-full border-2 border-dashed border-primary/30 rounded-2xl p-8 flex flex-col items-center gap-4 cursor-pointer hover:border-primary/60 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Upload size={28} className="text-primary" />
            </div>
            <div className="text-center">
              <h3 className="font-display text-lg">
                {file ? file.name : "Upload Your Resume"}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {file ? `${(file.size / 1024).toFixed(0)} KB • PDF` : "Click to select a PDF file (max 10MB)"}
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 w-full">
              <AlertCircle size={18} className="text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <Button onClick={handleAnalyze} disabled={!file} className="btn-primary px-8">
            <Sparkles size={16} className="mr-2" /> Analyze Resume
          </Button>
        </motion.div>
      )}

      {/* Analyzing */}
      <AnimatePresence>
        {analyzing && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="glass-card p-10 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full neon-gradient-bg flex items-center justify-center animate-pulse">
              <Sparkles size={24} className="text-white" />
            </div>
            <h3 className="font-display">Analyzing Your Resume...</h3>
            <p className="text-sm text-muted-foreground text-center">AI is extracting skills, evaluating ATS compatibility, and generating tailored questions</p>
            <div className="w-48 h-2 rounded-full bg-secondary/50 overflow-hidden">
              <motion.div initial={{ width: "0%" }} animate={{ width: "90%" }} transition={{ duration: 8, ease: "easeOut" }} className="h-full rounded-full neon-gradient-bg" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {analysis && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
            {/* Success banner */}
            <div className="glass-card p-4 flex items-center justify-between border border-green-500/20 bg-green-500/5">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={22} className="text-green-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Resume Analyzed Successfully</h3>
                  <p className="text-xs text-muted-foreground">{file?.name}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RefreshCw size={14} className="mr-1" /> New
              </Button>
            </div>

            {/* Profile Overview */}
            <div className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                  <User size={22} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-lg">{analysis.name}</h2>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Briefcase size={14} /> {analysis.current_role} • {analysis.experience_years}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">{analysis.summary}</p>
                </div>
              </div>
            </div>

            {/* ATS Score */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 size={20} className="text-primary" />
                <h3 className="font-display">ATS Compatibility Score</h3>
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-4xl font-bold font-display ${scoreColor(analysis.ats_score)}`}>
                  {analysis.ats_score}
                  <span className="text-lg text-muted-foreground">/100</span>
                </div>
                <div className="flex-1 h-3 rounded-full bg-secondary/50 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${analysis.ats_score}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className={`h-full rounded-full ${analysis.ats_score >= 80 ? "bg-green-500" : analysis.ats_score >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                  />
                </div>
              </div>
              {analysis.ats_tips?.length > 0 && (
                <div className="flex flex-col gap-2">
                  {analysis.ats_tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Target size={14} className="text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{tip}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Skills */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Star size={20} className="text-primary" />
                <h3 className="font-display">Skills Detected</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.skills?.map((skill, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-xs font-medium text-foreground"
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Education */}
            {analysis.education?.length > 0 && (
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <GraduationCap size={20} className="text-primary" />
                  <h3 className="font-display">Education</h3>
                </div>
                <div className="flex flex-col gap-2">
                  {analysis.education.map((edu, i) => (
                    <p key={i} className="text-sm text-muted-foreground">{edu}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp size={20} className="text-green-400" />
                  <h3 className="font-display text-sm">Strengths</h3>
                </div>
                <div className="flex flex-col gap-2">
                  {analysis.strengths?.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 size={14} className="text-green-400 shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AlertCircle size={20} className="text-yellow-400" />
                  <h3 className="font-display text-sm">Areas to Improve</h3>
                </div>
                <div className="flex flex-col gap-2">
                  {analysis.improvements?.map((imp, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <ArrowRight size={14} className="text-yellow-400 shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{imp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interview Questions */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles size={20} className="text-primary" />
                <h3 className="font-display">Tailored Interview Questions</h3>
              </div>
              <div className="flex flex-col gap-3">
                {analysis.questions?.map((q, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-secondary/30"
                  >
                    <span className="text-xs font-bold text-primary mt-0.5 shrink-0">Q{i + 1}</span>
                    <p className="text-sm text-foreground">{q}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-wrap gap-3">
              <Button asChild className="btn-primary">
                <Link to="/interview" className="flex items-center gap-2">
                  Start Practice Interview <ArrowRight size={16} />
                </Link>
              </Button>
              <Button variant="outline" onClick={handleReset}>
                Analyze Another Resume
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ResumePage;
