import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import AppSidebar from "@/components/AppSidebar";
import ParticleBackground from "@/components/ParticleBackground";
import { Loader2 } from "lucide-react";

const RootLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const isMobile = useIsMobile();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden">
      <AppSidebar />
      <ParticleBackground />

      <main
        className={`flex-1 min-w-0 flex flex-col transition-all duration-300 ${
          isMobile ? "ml-0 pt-16" : "ml-[260px] max-lg:ml-[76px]"
        }`}
      >
        <div className="root-layout flex-1">
          <Outlet />
        </div>
        <footer className={`py-4 px-6 text-center text-xs text-muted-foreground border-t border-border/30 ${
          isMobile ? "" : ""
        }`}>
          © {new Date().getFullYear()} Made with 💗 by Dhananjay Kale -  Laksh AI — Your AI Interview Coach
        </footer>
      </main>
    </div>
  );
};

export default RootLayout;
