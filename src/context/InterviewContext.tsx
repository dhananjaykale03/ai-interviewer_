import { createContext, useContext, useState, ReactNode } from "react";

interface InterviewSession {
  interviewId: string;
  role: string;
  type: string;
  questions: string[];
  answers: string[];
  completed: boolean;
  startedAt: string;
}

interface InterviewContextType {
  sessions: Record<string, InterviewSession>;
  startSession: (id: string, role: string, type: string, questions: string[]) => void;
  addAnswer: (id: string, answer: string) => void;
  completeSession: (id: string) => void;
  getSession: (id: string) => InterviewSession | undefined;
}

const InterviewCtx = createContext<InterviewContextType | null>(null);

export const useInterview = () => {
  const ctx = useContext(InterviewCtx);
  if (!ctx) throw new Error("useInterview must be used within InterviewProvider");
  return ctx;
};

export const InterviewProvider = ({ children }: { children: ReactNode }) => {
  const [sessions, setSessions] = useState<Record<string, InterviewSession>>(() => {
    const saved = localStorage.getItem("prepai-sessions");
    return saved ? JSON.parse(saved) : {};
  });

  const save = (s: Record<string, InterviewSession>) => {
    setSessions(s);
    localStorage.setItem("prepai-sessions", JSON.stringify(s));
  };

  const startSession = (id: string, role: string, type: string, questions: string[]) => {
    save({
      ...sessions,
      [id]: { interviewId: id, role, type, questions, answers: [], completed: false, startedAt: new Date().toISOString() },
    });
  };

  const addAnswer = (id: string, answer: string) => {
    const s = sessions[id];
    if (!s) return;
    save({ ...sessions, [id]: { ...s, answers: [...s.answers, answer] } });
  };

  const completeSession = (id: string) => {
    const s = sessions[id];
    if (!s) return;
    save({ ...sessions, [id]: { ...s, completed: true } });
  };

  const getSession = (id: string) => sessions[id];

  return (
    <InterviewCtx.Provider value={{ sessions, startSession, addAnswer, completeSession, getSession }}>
      {children}
    </InterviewCtx.Provider>
  );
};
