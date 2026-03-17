import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FolderClock, Play, Star, Calendar, Loader2, FileX } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

interface InterviewRow {
  id: string;
  role: string;
  type: string;
  completed: boolean;
  created_at: string;
  questions: string[];
  answers: string[];
  feedback?: { total_score: number } | null;
}

const HistoryPage = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<InterviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setInterviews([]);
      setLoading(false);
      return;
    }

    const fetchInterviews = async () => {
      const { data, error } = await supabase
        .from("interviews")
        .select("id, role, type, completed, created_at, questions, answers, feedback(total_score)")
        .eq("user_id", user.id)
        .eq("completed", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch interviews:", error);
      } else {
        const mapped = (data || []).map((row: any) => ({
          ...row,
          feedback: row.feedback?.[0] || null,
        }));
        setInterviews(mapped);
      }
      setLoading(false);
    };

    fetchInterviews();
  }, [user]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <FolderClock size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-display">Interview History</h3>
          <p className="text-sm text-muted-foreground">Review your past interview sessions</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : interviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <FileX size={48} className="text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">No interviews yet</h3>
          <p className="text-sm text-muted-foreground">Start your first interview to see it here!</p>
          <Link to="/interview" className="btn-primary mt-2">Start Interview</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {interviews.map((interview, i) => (
            <motion.div
              key={interview.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={`/feedback/${interview.id}`}>
                <div className="glass-card-hover p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
                    <Calendar size={14} />
                    {new Date(interview.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold capitalize text-foreground">{interview.role}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{interview.type}</span>
                      <span className="text-xs text-muted-foreground">
                        {(interview.answers as string[])?.length || 0} / {(interview.questions as string[])?.length || 0} answered
                      </span>
                      {interview.completed && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">Completed</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1">
                      <Star size={14} className="text-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        {interview.feedback ? `${interview.feedback.total_score}%` : "—"}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Play size={14} className="text-primary" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default HistoryPage;
