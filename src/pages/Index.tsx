import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";
import { companies } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import {
  Code2,
  Database,
  Briefcase,
  Users,
  Server,
  Brain,
  Mic,
  BarChart3,
  Eye,
  Zap,
  Globe,
  FileText,
  Loader2,
} from "lucide-react";

const interviewCategories = [
  { title: "Software Engineering", icon: Code2, color: "from-neon-purple/20 to-neon-blue/10" },
  { title: "Data Science", icon: Database, color: "from-neon-cyan/20 to-neon-blue/10" },
  { title: "Product Manager", icon: Briefcase, color: "from-neon-pink/20 to-neon-purple/10" },
  { title: "HR Round", icon: Users, color: "from-neon-blue/20 to-neon-cyan/10" },
  { title: "System Design", icon: Server, color: "from-neon-purple/20 to-neon-pink/10" },
  { title: "Coding Interview", icon: Code2, color: "from-neon-cyan/20 to-neon-purple/10" },
];

const aiInsights = [
  { title: "Filler Word Detection", description: "AI detects um, uh, like, so in real-time", icon: Mic },
  { title: "Speaking Speed", description: "Optimal pace analysis for clarity", icon: BarChart3 },
  { title: "Confidence Score", description: "Voice & body language AI analysis", icon: Brain },
  { title: "Eye Contact", description: "Camera-based attention tracking", icon: Eye },
  { title: "Emotion Detection", description: "Detects nervousness & confidence", icon: Zap },
  { title: "Multi-Language", description: "English, Hindi, Marathi & more", icon: Globe },
];

const premiumFeatures = [
  { title: "AI Voice Interview", desc: "AI asks questions using natural voice", icon: Mic },
  { title: "Body Language AI", desc: "Detect confidence using camera", icon: Eye },
  { title: "Resume Questions", desc: "Upload resume → AI generates questions", icon: FileText },
  { title: "Company Interviews", desc: "Google, Amazon, Microsoft prep", icon: Briefcase },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

interface InterviewItem {
  id: string;
  role: string;
  type: string;
  completed: boolean;
  created_at: string;
  questions: string[];
  answers: string[];
  feedback?: { total_score: number } | null;
}

const Home = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [loadingInterviews, setLoadingInterviews] = useState(true);

  useEffect(() => {
    const fetchCompletedInterviews = async () => {
      if (!user) {
        setInterviews([]);
        setLoadingInterviews(false);
        return;
      }

      setLoadingInterviews(true);
      const { data, error } = await supabase
        .from("interviews")
        .select("id, role, type, completed, created_at, questions, answers, feedback(total_score)")
        .eq("user_id", user.id)
        .eq("completed", true)
        .order("created_at", { ascending: false })
        .limit(6);

      if (error) {
        console.error("Failed to fetch completed interviews:", error);
        setInterviews([]);
      } else {
        const mapped = (data || []).map((row: any) => ({
          ...row,
          feedback: row.feedback?.[0] || null,
        }));
        setInterviews(mapped);
      }

      setLoadingInterviews(false);
    };

    fetchCompletedInterviews();
  }, [user]);

  return (
    <div className="flex flex-col gap-16">
      {/* ========== HERO ========== */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="card-cta relative"
      >
        <div className="flex flex-col gap-6 max-w-2xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              AI-Powered Interview Platform
            </span>
            <h1 className="leading-tight">
              Your Personal <span className="neon-gradient-text">AI Interviewer</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-lg text-muted-foreground max-w-lg"
          >
            Practice real interviews with an intelligent AI recruiter. Get instant feedback, improve your confidence, and land your dream job.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex gap-4 flex-wrap"
          >
            <Button asChild className="btn-primary !px-8 !py-3 text-base">
              <Link to="/interview">Start Mock Interview</Link>
            </Button>
            <Button variant="outline" className="btn-secondary !px-8 !py-3 text-base" asChild>
              <Link to="/history">View History</Link>
            </Button>
          </motion.div>
        </div>

        {/* Floating orbs */}
        <div className="hidden md:block relative w-[300px] h-[300px]">
          <motion.div
            animate={{ y: [-10, 10, -10], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute inset-0 rounded-full neon-gradient-bg opacity-20 blur-3xl"
          />
          <motion.div
            animate={{ y: [10, -10, 10] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute top-10 left-10 w-20 h-20 rounded-2xl glass-card neon-gradient-border flex items-center justify-center"
          >
            <Brain className="text-primary" size={28} />
          </motion.div>
          <motion.div
            animate={{ y: [-5, 15, -5] }}
            transition={{ duration: 4, repeat: Infinity, delay: 1 }}
            className="absolute bottom-10 right-10 w-16 h-16 rounded-xl glass-card neon-gradient-border flex items-center justify-center"
          >
            <Mic className="text-neon-cyan" size={22} />
          </motion.div>
          <motion.div
            animate={{ y: [5, -12, 5] }}
            transition={{ duration: 7, repeat: Infinity, delay: 0.5 }}
            className="absolute top-1/2 right-0 w-14 h-14 rounded-lg glass-card neon-gradient-border flex items-center justify-center"
          >
            <Zap className="text-neon-pink" size={20} />
          </motion.div>
        </div>
      </motion.section>

      {/* ========== COMPANY LOGOS ========== */}
      <div className="w-full overflow-hidden py-4">
        <p className="text-xs text-muted-foreground text-center mb-6 uppercase tracking-widest">
          Trusted by candidates from top companies
        </p>
        <div className="flex gap-16 animate-marquee whitespace-nowrap">
          {[...companies, ...companies, ...companies].map((company, i) => (
            <div key={i} className="flex items-center gap-3 opacity-40 hover:opacity-80 transition-opacity">
              <img src={company.logo} alt={company.name} className="w-8 h-8 rounded-lg" />
              <span className="text-lg font-semibold text-muted-foreground">{company.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ========== INTERVIEW CATEGORIES ========== */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2>
            Interview <span className="neon-gradient-text">Categories</span>
          </h2>
          <p className="text-muted-foreground mt-2">Choose your interview type and start practicing</p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {interviewCategories.map((cat) => (
            <motion.div key={cat.title} variants={itemVariants}>
              <Link to="/interview">
                <div className={`glass-card-hover p-6 flex items-center gap-4 bg-gradient-to-br ${cat.color}`}>
                  <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center border border-border/30">
                    <cat.icon size={22} className="text-primary" />
                  </div>
                  <span className="font-semibold text-foreground">{cat.title}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ========== YOUR COMPLETED INTERVIEWS ========== */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2>
            Your <span className="neon-gradient-text">Completed Interviews</span>
          </h2>
          <p className="text-muted-foreground mt-2">Only your real completed sessions are shown here</p>
        </motion.div>
        <div className="interviews-section">
          {loadingInterviews ? (
            <div className="glass-card p-10 text-center col-span-full flex items-center justify-center gap-2">
              <Loader2 size={18} className="animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Loading completed interviews...</span>
            </div>
          ) : interviews.length > 0 ? (
            interviews.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={[]}
                createdAt={interview.created_at}
                score={interview.feedback?.total_score ?? null}
                answeredCount={(interview.answers as string[])?.length || 0}
                questionCount={(interview.questions as string[])?.length || 0}
                completed={interview.completed}
                hasFeedback={!!interview.feedback}
              />
            ))
          ) : (
            <div className="glass-card p-10 text-center col-span-full">
              <p className="text-muted-foreground">No completed interviews yet. Finish one to see it here.</p>
            </div>
          )}
        </div>
      </section>

      {/* ========== AI INSIGHTS ========== */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2>
            AI <span className="neon-gradient-text">Insights</span>
          </h2>
          <p className="text-muted-foreground mt-2">Real-time AI analysis to sharpen your interview skills</p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {aiInsights.map((insight) => (
            <motion.div key={insight.title} variants={itemVariants}>
              <div className="glass-card-hover p-6 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg neon-gradient-bg flex items-center justify-center">
                  <insight.icon size={18} className="text-white" />
                </div>
                <h3 className="text-base font-semibold">{insight.title}</h3>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ========== PREMIUM FEATURES ========== */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2>
            Premium <span className="neon-gradient-text">Features</span>
          </h2>
          <p className="text-muted-foreground mt-2">Unlock the full potential of AI-powered interviews</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {premiumFeatures.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="glass-card-hover p-8 flex items-start gap-5 neon-gradient-border">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                  <feat.icon size={24} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{feat.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========== CONTINUE PRACTICE ========== */}
      <section>
        <div className="glass-card p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 neon-gradient-border">
          <div>
            <h3 className="text-xl font-display">Ready for your next interview?</h3>
            <p className="text-sm text-muted-foreground mt-1">Start a new real session and get fresh AI feedback.</p>
          </div>
          <div className="flex gap-3">
            <Button className="btn-primary" asChild>
              <Link to="/interview">Start Interview</Link>
            </Button>
            <Button className="btn-secondary" asChild>
              <Link to="/history">Open History</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
