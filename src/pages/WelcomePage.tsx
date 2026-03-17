import { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

const text = "Welcome";

const WelcomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => setDone(true), 3200);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  useEffect(() => {
    if (done) {
      const nav = setTimeout(() => navigate("/home"), 600);
      return () => clearTimeout(nav);
    }
  }, [done, navigate]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace />;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background"
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.15 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute w-[500px] h-[500px] rounded-full neon-gradient-bg blur-[120px]"
          />

          <div className="relative flex flex-col items-center">
            <div className="flex overflow-hidden">
              {text.split("").map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 60, rotateX: -90, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  transition={{
                    delay: 0.6 + i * 0.15,
                    duration: 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-5xl sm:text-7xl md:text-8xl font-display font-bold neon-gradient-text inline-block"
                  style={{ perspective: "600px" }}
                >
                  {char}
                </motion.span>
              ))}
            </div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                delay: 0.6 + text.length * 0.15 + 0.3,
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-3 h-1 w-full origin-left rounded-full neon-gradient-bg"
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{
                delay: 0.6 + text.length * 0.15 + 1,
                duration: 1.2,
                ease: "easeInOut",
              }}
              className="mt-1 h-[2px] w-full rounded-full bg-primary/40 blur-sm"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomePage;
