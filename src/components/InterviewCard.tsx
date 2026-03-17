import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DisplayTechIcons from "./DisplayTechIcons";
import { cn, getRandomInterviewCover } from "@/lib/utils";
import { InterviewCardProps } from "@/types";
import { useMemo } from "react";
import { motion } from "framer-motion";

const InterviewCard = ({
  interviewId,
  role,
  type,
  techstack,
  createdAt,
  score,
  answeredCount,
  questionCount,
  completed,
  hasFeedback,
}: InterviewCardProps) => {
  const cover = useMemo(() => getRandomInterviewCover(), []);
  const normalizedType = /mix/gi.test(type) ? "Mixed" : type;

  const badgeColor: Record<string, string> = {
    Behavioral: "from-neon-cyan/20 to-neon-blue/20 text-neon-cyan border-neon-cyan/30",
    Mixed: "from-neon-purple/20 to-neon-pink/20 text-neon-purple border-neon-purple/30",
    Technical: "from-neon-blue/20 to-neon-purple/20 text-neon-blue border-neon-blue/30",
    generate: "from-neon-purple/20 to-neon-pink/20 text-neon-purple border-neon-purple/30",
  };

  const formattedDate = new Date(createdAt || Date.now()).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const scoreLabel = typeof score === "number" ? `${Math.round(score)}%` : "—";
  const interviewLink = hasFeedback ? `/feedback/${interviewId}` : `/interview/${interviewId}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="w-full"
    >
      <div className="card-interview">
        <div className="flex flex-col gap-4">
          <div
            className={cn(
              "absolute top-0 right-0 w-fit px-4 py-1.5 rounded-bl-xl border-b border-l bg-gradient-to-r text-xs font-semibold",
              badgeColor[normalizedType] || badgeColor.Mixed,
            )}
          >
            {normalizedType}
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-secondary/50 flex items-center justify-center p-2 border border-border/50">
              <img src={cover} alt="interview cover" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="text-base font-semibold capitalize">{role}</h3>
              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
          </div>

          {typeof score === "number" && (
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${score}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className="h-full rounded-full neon-gradient-bg"
                />
              </div>
              <span className="text-xs font-bold text-primary">{scoreLabel}</span>
            </div>
          )}

          <p className="line-clamp-2 text-sm text-muted-foreground">
            {completed
              ? hasFeedback
                ? "Interview completed with AI feedback available."
                : "Interview completed. Feedback is still being prepared."
              : "Interview is still in progress."}
          </p>

          {typeof answeredCount === "number" && typeof questionCount === "number" && (
            <p className="text-xs text-muted-foreground">
              {answeredCount} / {questionCount} answered
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/30">
          {techstack && techstack.length > 0 ? (
            <DisplayTechIcons techStack={techstack} />
          ) : (
            <span className="text-xs text-muted-foreground">Interview Session</span>
          )}

          <Button className="btn-primary text-xs !px-4 !py-2" asChild>
            <Link to={interviewLink}>{hasFeedback ? "View Feedback" : "View"}</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default InterviewCard;
