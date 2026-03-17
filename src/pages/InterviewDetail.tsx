import { useParams, Navigate } from "react-router-dom";
import Agent from "@/components/Agent";
import DisplayTechIcons from "@/components/DisplayTechIcons";
import { useAuth } from "@/context/AuthContext";
import { roleQuestions } from "@/constants/questions";
import { getRandomInterviewCover } from "@/lib/utils";
import { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

interface InterviewData {
  id: string;
  role: string;
  type: string;
  questions: string[];
  completed: boolean;
}

const InterviewDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const cover = useMemo(() => getRandomInterviewCover(), []);
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterview = async () => {
      if (!id || !user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("interviews")
        .select("id, role, type, questions, completed")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Failed to fetch interview detail:", error);
      }

      setInterview((data as InterviewData | null) || null);
      setLoading(false);
    };

    fetchInterview();
  }, [id, user]);

  if (!id) return <Navigate to="/history" replace />;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!interview) return <Navigate to="/history" replace />;

  const questions =
    (interview.questions as string[])?.length > 0
      ? (interview.questions as string[])
      : roleQuestions[interview.role] || roleQuestions["Software Engineering"] || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-8"
    >
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center border border-border/50 p-2">
            <img src={cover} alt="interview cover" className="w-full h-full object-contain" />
          </div>
          <div>
            <h3 className="capitalize font-display">{interview.role} Interview</h3>
            <div className="mt-1">
              <DisplayTechIcons techStack={[]} />
            </div>
          </div>
        </div>
        <span className="glass-card px-4 py-2 text-sm font-semibold text-foreground neon-gradient-border">
          {interview.type}
        </span>
      </div>

      <Agent
        userName={user?.name || "User"}
        userId={user?.id}
        type="interview"
        questions={questions}
        questionCount={Math.min(questions.length, 10)}
        role={interview.role}
      />
    </motion.div>
  );
};

export default InterviewDetail;
