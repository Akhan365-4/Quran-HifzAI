import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface PageSession {
  pageNumber: number;
  juzNumber: number;
  mistakes: number;
  completedAt: string;
  duration: number;
}

export interface JuzProgress {
  juzNumber: number;
  pages: Record<number, PageSession | null>;
}

export type PerformanceColor = "good" | "average" | "poor" | "untouched";

interface RecitationContextType {
  sessions: PageSession[];
  getPagePerformance: (
    pageNumber: number,
    difficulty: string
  ) => PerformanceColor;
  saveSession: (session: PageSession) => Promise<void>;
  getLessonPlan: (
    difficulty: string,
    dailyPages: number,
    targetJuz: number
  ) => LessonDay[];
  streak: number;
  totalPagesMemorized: number;
}

export interface LessonDay {
  day: number;
  date: string;
  pages: number[];
  isToday: boolean;
  isCompleted: boolean;
}

const RecitationContext = createContext<RecitationContextType | undefined>(
  undefined
);

const STORAGE_KEY = "@hifzai_sessions";

function getMistakeThreshold(
  difficulty: string
): { good: number; average: number } {
  switch (difficulty) {
    case "easy":
      return { good: 4, average: 6 };
    case "pro":
      return { good: 1, average: 2 };
    default:
      return { good: 2, average: 4 };
  }
}

export function RecitationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sessions, setSessions] = useState<PageSession[]>([]);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setSessions(JSON.parse(stored));
    } catch {}
  };

  const saveSession = useCallback(async (session: PageSession) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.pageNumber !== session.pageNumber);
      const updated = [...filtered, session];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getPagePerformance = useCallback(
    (pageNumber: number, difficulty: string): PerformanceColor => {
      const session = sessions.find((s) => s.pageNumber === pageNumber);
      if (!session) return "untouched";
      const { good, average } = getMistakeThreshold(difficulty);
      if (session.mistakes <= good) return "good";
      if (session.mistakes <= average) return "average";
      return "poor";
    },
    [sessions]
  );

  const getLessonPlan = useCallback(
    (difficulty: string, dailyPages: number, targetJuz: number): LessonDay[] => {
      const plan: LessonDay[] = [];
      const today = new Date();
      const totalPages = targetJuz * 20;
      const totalDays = Math.ceil(totalPages / dailyPages);

      for (let day = 0; day < Math.min(totalDays, 30); day++) {
        const date = new Date(today);
        date.setDate(today.getDate() + day);
        const startPage = day * dailyPages + 1;
        const pages: number[] = [];
        for (let p = startPage; p < startPage + dailyPages && p <= totalPages; p++) {
          pages.push(p);
        }

        const isToday = day === 0;
        const isCompleted = pages.every((p) =>
          sessions.some((s) => s.pageNumber === p)
        );

        plan.push({
          day: day + 1,
          date: date.toISOString().split("T")[0],
          pages,
          isToday,
          isCompleted,
        });
      }
      return plan;
    },
    [sessions]
  );

  const streak = React.useMemo(() => {
    if (sessions.length === 0) return 0;
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const hasSession = sessions.some(
        (s) => s.completedAt.startsWith(dateStr)
      );
      if (hasSession) count++;
      else if (i > 0) break;
    }
    return count;
  }, [sessions]);

  const totalPagesMemorized = React.useMemo(() => {
    const unique = new Set(sessions.map((s) => s.pageNumber));
    return unique.size;
  }, [sessions]);

  return (
    <RecitationContext.Provider
      value={{
        sessions,
        getPagePerformance,
        saveSession,
        getLessonPlan,
        streak,
        totalPagesMemorized,
      }}
    >
      {children}
    </RecitationContext.Provider>
  );
}

export function useRecitation() {
  const context = useContext(RecitationContext);
  if (!context)
    throw new Error("useRecitation must be used within RecitationProvider");
  return context;
}
