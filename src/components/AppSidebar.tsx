import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import logoImg from "@/assets/logo.png";
import {
  LayoutDashboard,
  Mic,
  BarChart3,
  FolderClock,
  Brain,
  FileText,
  Target,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/home" },
  { title: "Start Interview", icon: Mic, path: "/interview" },
  { title: "Performance", icon: BarChart3, path: "/analytics" },
  { title: "History", icon: FolderClock, path: "/history" },
  { title: "AI Coaching", icon: Brain, path: "/ai-coaching" },
  { title: "Resume Analyzer", icon: FileText, path: "/resume" },
  { title: "Company Interviews", icon: Target, path: "/company" },
  { title: "Settings", icon: Settings, path: "/settings" },
  { title: "Profile", icon: User, path: "/profile" },
];

const AppSidebar = () => {
  const isMobile = useIsMobile();
  const [expanded, setExpanded] = useState(!isMobile);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { signOut } = useAuth();

  // Mobile: overlay sidebar
  if (isMobile) {
    return (
      <>
        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed top-4 left-4 z-[60] w-10 h-10 rounded-xl bg-secondary/80 backdrop-blur-lg border border-border/30 flex items-center justify-center"
        >
          <Menu size={20} className="text-foreground" />
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] bg-background/60 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              {/* Sidebar */}
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="fixed left-0 top-0 bottom-0 z-[70] w-[260px] sidebar-glass flex flex-col"
              >
                <div className="flex items-center justify-between px-5 py-6 border-b border-border/30">
                  <div className="flex items-center gap-3">
                    <img src={logoImg} alt="Laksh AI" className="w-9 h-9 rounded-full shrink-0 object-cover" />
                    <h2 className="text-lg font-bold neon-gradient-text whitespace-nowrap font-display">Laksh AI</h2>
                  </div>
                  <button onClick={() => setMobileOpen(false)}>
                    <X size={20} className="text-muted-foreground" />
                  </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
                  {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className="relative">
                        <div
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 ${
                            isActive ? "bg-primary/15 text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-full neon-gradient-bg" />
                          )}
                          <item.icon size={20} className={`shrink-0 ${isActive ? "text-primary" : ""}`} />
                          <span className="text-sm font-medium">{item.title}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>

                <div className="px-3 py-4 border-t border-border/30">
                  <button
                    onClick={signOut}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 w-full"
                  >
                    <LogOut size={20} className="shrink-0" />
                    <span className="text-sm font-medium">Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Desktop sidebar
  return (
    <motion.aside
      animate={{ width: expanded ? 260 : 76 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 bottom-0 z-50 sidebar-glass flex flex-col"
    >
      <div className="flex items-center gap-3 px-5 py-6 border-b border-border/30">
        <img src={logoImg} alt="Laksh AI" className="w-9 h-9 rounded-full shrink-0 object-cover" />
        <AnimatePresence>
          {expanded && (
            <motion.h2
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-lg font-bold neon-gradient-text whitespace-nowrap font-display"
            >
              Laksh AI
            </motion.h2>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className="relative group">
              <motion.div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 ${
                  isActive ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
                whileHover={{ x: 2 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-full neon-gradient-bg"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon
                  size={20}
                  className={`shrink-0 transition-all duration-300 ${
                    isActive ? "text-primary drop-shadow-[0_0_8px_hsl(260,100%,65%)]" : "group-hover:text-primary"
                  }`}
                />
                <AnimatePresence>
                  {expanded && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {item.title}
                    </motion.span>
                  )}
                </AnimatePresence>
                {!expanded && (
                  <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-secondary text-foreground text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {item.title}
                  </div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border/30">
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 w-full group"
        >
          <LogOut size={20} className="shrink-0" />
          <AnimatePresence>
            {expanded && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium">
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center hover:bg-primary/20 hover:border-primary/40 transition-all duration-300 z-50"
      >
        {expanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>
    </motion.aside>
  );
};

export default AppSidebar;
