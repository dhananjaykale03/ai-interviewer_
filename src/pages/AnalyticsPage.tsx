import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Award, Clock, Target, Loader2, FileX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";

interface FeedbackRow {
  total_score: number;
  category_scores: { name: string; score: number }[];
  created_at: string;
}

interface InterviewRow {
  id: string;
  role: string;
  created_at: string;
  completed: boolean;
}

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>([]);
  const [interviews, setInterviews] = useState<InterviewRow[]>([]);

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const fetch = async () => {
      const [fbRes, intRes] = await Promise.all([
        supabase
          .from("feedback")
          .select("total_score, category_scores, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("interviews")
          .select("id, role, created_at, completed")
          .eq("user_id", user.id)
          .eq("completed", true)
          .order("created_at", { ascending: false }),
      ]);

      if (fbRes.data) setFeedbacks(fbRes.data as FeedbackRow[]);
      if (intRes.data) setInterviews(intRes.data);
      setLoading(false);
    };

    fetch();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const totalInterviews = interviews.length;
  const avgScore = feedbacks.length
    ? Math.round(feedbacks.reduce((s, f) => s + f.total_score, 0) / feedbacks.length)
    : 0;

  // Aggregate category scores
  const categoryMap: Record<string, { total: number; count: number }> = {};
  feedbacks.forEach((fb) => {
    const cats = fb.category_scores as { name: string; score: number }[];
    if (Array.isArray(cats)) {
      cats.forEach((c) => {
        if (!categoryMap[c.name]) categoryMap[c.name] = { total: 0, count: 0 };
        categoryMap[c.name].total += c.score;
        categoryMap[c.name].count += 1;
      });
    }
  });

  const skillScores = Object.entries(categoryMap)
    .map(([name, { total, count }]) => ({ skill: name, score: Math.round(total / count) }))
    .sort((a, b) => b.score - a.score);

  const bestCategory = skillScores[0]?.skill || "—";
  const bestCategoryScore = skillScores[0]?.score || 0;

  // Recent scores for chart (last 7 feedbacks)
  const recentScores = feedbacks.slice(-7).map((f) => ({
    label: new Date(f.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    score: f.total_score,
  }));

  const gradientColors = [
    "from-primary to-accent",
    "from-accent to-primary",
    "from-primary/80 to-accent/80",
    "from-accent/80 to-primary/80",
    "from-primary/60 to-accent/60",
  ];

  const metrics = [
    { label: "Total Interviews", value: String(totalInterviews), icon: Target, sub: `${interviews.length} completed` },
    { label: "Average Score", value: feedbacks.length ? `${avgScore}%` : "—", icon: TrendingUp, sub: feedbacks.length ? `across ${feedbacks.length} sessions` : "No data yet" },
    { label: "Best Category", value: bestCategory, icon: Award, sub: bestCategoryScore ? `Score: ${bestCategoryScore}` : "" },
    { label: "Sessions This Month", value: String(interviews.filter((i) => new Date(i.created_at) > new Date(Date.now() - 30 * 86400000)).length), icon: Clock, sub: "Last 30 days" },
  ];

  const noData = totalInterviews === 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <BarChart3 size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-display">Performance Analytics</h3>
          <p className="text-sm text-muted-foreground">Track your interview performance over time</p>
        </div>
      </div>

      {noData ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <FileX size={48} className="text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">No analytics yet</h3>
          <p className="text-sm text-muted-foreground text-center">Complete your first interview to see real performance data here.</p>
          <Link to="/interview" className="btn-primary mt-2">Start Interview</Link>
        </div>
      ) : (
        <>
          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                    <m.icon size={18} className="text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">{m.sub}</span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{m.value}</p>
                  <p className="text-sm text-muted-foreground">{m.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Skill Breakdown */}
          {skillScores.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="font-display mb-6">Skill Breakdown</h3>
              <div className="flex flex-col gap-4">
                {skillScores.map((s, i) => (
                  <motion.div
                    key={s.skill}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4"
                  >
                    <span className="text-sm text-muted-foreground w-40 shrink-0">{s.skill}</span>
                    <div className="flex-1 h-3 rounded-full bg-secondary/50 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.score}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className={`h-full rounded-full bg-gradient-to-r ${gradientColors[i % gradientColors.length]}`}
                      />
                    </div>
                    <span className="text-sm font-semibold text-foreground w-12 text-right">{s.score}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Score Trend Chart */}
          {recentScores.length > 1 && (
            <div className="glass-card p-6">
              <h3 className="font-display mb-6">Score Trend</h3>
              <div className="flex items-end gap-3 h-48">
                {recentScores.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">{d.score}%</span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${d.score}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="w-full rounded-t-lg neon-gradient-bg opacity-80 min-h-[4px]"
                    />
                    <span className="text-xs text-muted-foreground">{d.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default AnalyticsPage;
