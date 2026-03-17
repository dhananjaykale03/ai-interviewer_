import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";

import RootLayout from "@/components/RootLayout";
import Home from "@/pages/Index";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
import InterviewPage from "@/pages/InterviewPage";
import InterviewDetail from "@/pages/InterviewDetail";
import FeedbackPage from "@/pages/FeedbackPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import HistoryPage from "@/pages/HistoryPage";
import AIFeedbackPage from "@/pages/AIFeedbackPage";
import ResumePage from "@/pages/ResumePage";
import CompanyPage from "@/pages/CompanyPage";
import SettingsPage from "@/pages/SettingsPage";
import ProfilePage from "@/pages/ProfilePage";
import WelcomePage from "@/pages/WelcomePage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<SignIn />} />
              <Route path="/sign-in" element={<SignIn />} />
              <Route path="/sign-up" element={<SignUp />} />
              <Route path="/welcome" element={<WelcomePage />} />
              <Route element={<RootLayout />}>
                <Route path="/home" element={<Home />} />
                <Route path="/interview" element={<InterviewPage />} />
                <Route path="/interview/:id" element={<InterviewDetail />} />
                <Route path="/interview/:id/feedback" element={<FeedbackPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/feedback" element={<FeedbackPage />} />
                <Route path="/feedback/:id" element={<FeedbackPage />} />
                <Route path="/ai-coaching" element={<AIFeedbackPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/company" element={<CompanyPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
