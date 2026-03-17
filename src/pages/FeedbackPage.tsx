import { useParams, Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Star, Calendar, TrendingUp, CheckCircle2, AlertCircle, RotateCcw, Loader2, MessageSquare, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

interface QuestionFeedback {
  question: string;
  score: number;
  feedback: string;
  improvedAnswer: string;
}

interface Feedback {
  total_score: number;
  category_scores: { name: string; score: number; comment: string }[];
  strengths: string[];
  areas_for_improvement: string[];
  final_assessment: string;
  question_feedback?: QuestionFeedback[];
  created_at: string;
}

interface InterviewData {
  role: string;
  questions: string[];
  answers: string[];
}

const FeedbackPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !user) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 6;

    const fetchInterview = async () => {
      const { data } = await supabase
        .from("interviews")
        .select("role, questions, answers")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!cancelled && data) {
        setInterview(data as any);
      }
    };

    const pollFeedback = async () => {
      const { data, error: fbError } = await supabase
        .from("feedback")
        .select("*")
        .eq("interview_id", id)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (cancelled) return;
      if (fbError) throw fbError;

      if (data && data.length > 0) {
        setFeedback(data[0] as any);
        setError(null);
        setLoading(false);
        return;
      }

      if (attempts < maxAttempts) {
        attempts += 1;
        timer = setTimeout(() => {
          pollFeedback();
        }, 2000);
        return;
      }

      setError("Feedback is still being generated. Please check back shortly.");
      setLoading(false);
    };

    const fetchFeedback = async () => {
      try {
        await fetchInterview();
        await pollFeedback();
      } catch (err: any) {
        console.error("Feedback fetch error:", err);
        if (!cancelled) {
          setError(err.message || "Failed to load feedback");
          setLoading(false);
        }
      }
    };

    fetchFeedback();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id, user]);

  if (!id && !loading) return <Navigate to="/history" replace />;

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center gap-6 min-h-[60vh]"
      >
        <div className="relative">
          <div className="w-20 h-20 rounded-full neon-gradient-bg opacity-20 animate-ping absolute inset-0" />
          <div className="w-20 h-20 rounded-full neon-gradient-bg flex items-center justify-center relative">
            <Loader2 size={32} className="text-primary-foreground animate-spin" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-display">Loading feedback...</h2>
          <p className="text-sm text-muted-foreground mt-2">Retrieving your interview analysis</p>
        </div>
      </motion.div>
    );
  }

  if (error || !feedback) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center gap-6 min-h-[60vh]"
      >
        <AlertCircle size={48} className="text-destructive" />
        <h2 className="text-xl">Feedback Unavailable</h2>
        <p className="text-sm text-muted-foreground">{error || "Something went wrong"}</p>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link to="/history">View History</Link>
          </Button>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </motion.div>
    );
  }

  const roleName = interview?.role || "Interview";
  const formattedDate = new Date(feedback.created_at).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-destructive";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "from-green-500/20 to-green-500/5";
    if (score >= 60) return "from-yellow-500/20 to-yellow-500/5";
    return "from-red-500/20 to-red-500/5";
  };

  const categoryScores = feedback.category_scores as { name: string; score: number; comment: string }[];
  const strengths = feedback.strengths as string[];
  const areasForImprovement = feedback.areas_for_improvement as string[];
  const questionFeedback = feedback.question_feedback as QuestionFeedback[] | undefined;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="section-feedback"
    >
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          AI-Powered Analysis
        </span>
        <h1 className="text-3xl md:text-4xl">
          Interview <span className="neon-gradient-text">Feedback</span>
        </h1>
        <p className="text-muted-foreground mt-2 capitalize">{roleName} Interview</p>
      </motion.div>

      {/* Score + Date */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex flex-wrap gap-4 justify-center">
        <div className="glass-card px-6 py-4 flex items-center gap-3 neon-gradient-border">
          <Star className="text-primary" size={22} />
          <div>
            <p className="text-xs text-muted-foreground">Overall Score</p>
            <p className={`text-2xl font-bold ${getScoreColor(feedback.total_score)}`}>
              {feedback.total_score}<span className="text-sm text-muted-foreground">/100</span>
            </p>
          </div>
        </div>
        <div className="glass-card px-6 py-4 flex items-center gap-3">
          <Calendar className="text-muted-foreground" size={20} />
          <div>
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="text-sm font-medium text-foreground">{formattedDate}</p>
          </div>
        </div>
        {interview && (
          <div className="glass-card px-6 py-4 flex items-center gap-3">
            <RotateCcw className="text-muted-foreground" size={20} />
            <div>
              <p className="text-xs text-muted-foreground">Questions Answered</p>
              <p className="text-sm font-medium text-foreground">{(interview.answers as string[])?.length || 0} / {(interview.questions as string[])?.length || 0}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Assessment */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
        <p className="text-muted-foreground leading-relaxed">{feedback.final_assessment}</p>
      </motion.div>

      {/* Category Scores */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="text-primary" size={22} />
          Score Breakdown
        </h2>
        <div className="grid gap-4">
          {categoryScores.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className={`glass-card p-5 bg-gradient-to-r ${getScoreBg(category.score)}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-foreground">{category.name}</span>
                <span className={`text-lg font-bold ${getScoreColor(category.score)}`}>{category.score}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-secondary overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${category.score}%` }}
                  transition={{ duration: 1, delay: 0.6 + index * 0.1 }}
                  className="h-full rounded-full neon-gradient-bg"
                />
              </div>
              <p className="text-sm text-muted-foreground">{category.comment}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass-card p-6 neon-gradient-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="text-green-400" size={20} />
            Strengths
          </h3>
          <ul className="space-y-3 list-none">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="glass-card p-6 neon-gradient-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="text-yellow-400" size={20} />
            Areas to Improve
          </h3>
          <ul className="space-y-3 list-none">
            {areasForImprovement.map((a, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-2 shrink-0" />
                {a}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Per-Question Feedback */}
      {questionFeedback && questionFeedback.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="text-primary" size={22} />
            Question-by-Question Analysis
          </h2>
          <div className="grid gap-4">
            {questionFeedback.map((qf, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + index * 0.08 }}
                className="glass-card p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <p className="text-sm font-medium text-foreground flex-1">
                    <span className="text-primary font-bold mr-2">Q{index + 1}.</span>
                    {qf.question}
                  </p>
                  <span className={`text-sm font-bold shrink-0 ${getScoreColor(qf.score)}`}>
                    {qf.score}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{qf.feedback}</p>
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <div className="flex items-center gap-2 mb-1">
                    <Lightbulb size={14} className="text-primary" />
                    <span className="text-xs font-semibold text-primary">How to improve</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{qf.improvedAnswer}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="flex gap-4 justify-center flex-wrap">
        <Button className="btn-secondary" asChild>
          <Link to="/history">View History</Link>
        </Button>
        <Button className="btn-primary" asChild>
          <Link to="/interview">Start New Interview</Link>
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default FeedbackPage;
