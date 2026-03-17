import { motion } from "framer-motion";
import { Target, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { companyQuestions } from "@/constants/questions";

const companyInterviews = [
  { name: "Google", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg", rounds: ["Technical", "System Design", "Behavioral", "Googleyness"], difficulty: "Hard" },
  { name: "Amazon", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg", rounds: ["Leadership Principles", "Technical", "System Design", "Bar Raiser"], difficulty: "Hard" },
  { name: "Microsoft", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg", rounds: ["Technical", "Problem Solving", "Behavioral", "Design"], difficulty: "Medium" },
  { name: "Meta", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/facebook/facebook-original.svg", rounds: ["Coding", "System Design", "Behavioral", "Product Sense"], difficulty: "Hard" },
  { name: "Apple", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apple/apple-original.svg", rounds: ["Technical", "Team Fit", "Problem Solving", "Creativity"], difficulty: "Medium" },
  { name: "Netflix", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg", rounds: ["Technical", "Culture Fit", "System Design"], difficulty: "Hard" },
];

const difficultyColor: Record<string, string> = {
  Hard: "text-destructive border-destructive/20 bg-destructive/5",
  Medium: "text-accent border-accent/20 bg-accent/5",
};

const CompanyPage = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <Target size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-display">Company-Specific Interviews</h3>
          <p className="text-sm text-muted-foreground">Practice interviews tailored to top tech companies</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {companyInterviews.map((company, i) => {
          const hasQuestions = !!companyQuestions[company.name];
          return (
            <motion.div
              key={company.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link to={`/interview?role=${encodeURIComponent(company.name)}`}>
                <div className="glass-card-hover p-6 flex flex-col gap-4 neon-gradient-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-lg" />
                      <h3 className="text-lg font-semibold text-foreground">{company.name}</h3>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${difficultyColor[company.difficulty]}`}>
                      {company.difficulty}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {company.rounds.map((round) => (
                      <span key={round} className="text-xs px-2.5 py-1 rounded-full bg-secondary/50 text-muted-foreground border border-border/30">
                        {round}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-primary mt-auto">
                    <span>Start Practice</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default CompanyPage;
