import { motion } from "framer-motion";
import { Brain, Lightbulb, AlertTriangle, CheckCircle2, MessageSquare } from "lucide-react";

const tips = [
  { title: "Reduce Filler Words", detail: "You used 'um' 12 times and 'like' 8 times. Try pausing instead.", icon: MessageSquare, type: "warning" },
  { title: "Great Eye Contact", detail: "Maintained consistent eye contact 78% of the time.", icon: CheckCircle2, type: "success" },
  { title: "Improve Answer Structure", detail: "Use the STAR method (Situation, Task, Action, Result) for behavioral questions.", icon: Lightbulb, type: "tip" },
  { title: "Speaking Pace", detail: "Your speaking speed is 145 WPM. Ideal range is 130-160 WPM. Great job!", icon: CheckCircle2, type: "success" },
  { title: "Technical Depth", detail: "Add more specific examples when discussing system design concepts.", icon: AlertTriangle, type: "warning" },
  { title: "Confidence Boost", detail: "Your confidence increased 15% compared to your last session. Keep it up!", icon: CheckCircle2, type: "success" },
];

const typeStyles: Record<string, string> = {
  success: "border-green-500/20 bg-green-500/5",
  warning: "border-yellow-500/20 bg-yellow-500/5",
  tip: "border-primary/20 bg-primary/5",
};

const iconStyles: Record<string, string> = {
  success: "text-green-400",
  warning: "text-yellow-400",
  tip: "text-primary",
};

const AIFeedbackPage = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <Brain size={18} className="text-white" />
        </div>
        <div>
          <h3 className="font-display">AI Coaching Feedback</h3>
          <p className="text-sm text-muted-foreground">Personalized AI suggestions to improve your interview skills</p>
        </div>
      </div>

      {/* Overall Summary */}
      <div className="glass-card p-6 neon-gradient-border">
        <h3 className="font-display mb-3">Overall Assessment</h3>
        <p className="text-muted-foreground leading-relaxed">
          Based on your recent interviews, you show strong communication skills and improving technical knowledge. 
          Focus areas include reducing filler words, using structured answer frameworks, and adding more depth to system design discussions. 
          Your confidence has been steadily improving — keep practicing consistently.
        </p>
      </div>

      {/* Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map((tip, i) => (
          <motion.div
            key={tip.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`glass-card p-5 flex items-start gap-4 border ${typeStyles[tip.type]}`}
          >
            <div className="shrink-0 mt-0.5">
              <tip.icon size={20} className={iconStyles[tip.type]} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{tip.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{tip.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default AIFeedbackPage;
