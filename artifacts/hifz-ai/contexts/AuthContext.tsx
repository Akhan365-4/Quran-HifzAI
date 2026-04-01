import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type DifficultyLevel = "easy" | "medium" | "pro";

export interface UserGoals {
  dailyPages: number;
  targetJuz: number;
  reminderTime: string;
  difficulty: DifficultyLevel;
}

export interface User {
  id: string;
  name: string;
  email: string;
  goals: UserGoals;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isOnboarded: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateGoals: (goals: UserGoals) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: "@hifzai_user",
  ONBOARDED: "@hifzai_onboarded",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const [storedUser, onboarded] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
      ]);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setIsOnboarded(onboarded === "true");
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, _password: string) => {
    const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      if (parsed.email === email) {
        setUser(parsed);
        return;
      }
    }
    throw new Error("Invalid email or password");
  }, []);

  const register = useCallback(
    async (name: string, email: string, _password: string) => {
      const newUser: User = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name,
        email,
        goals: {
          dailyPages: 1,
          targetJuz: 30,
          reminderTime: "06:00",
          difficulty: "medium",
        },
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      setUser(newUser);
    },
    []
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    setUser(null);
    setIsOnboarded(false);
  }, []);

  const updateGoals = useCallback(
    async (goals: UserGoals) => {
      if (!user) return;
      const updated = { ...user, goals };
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
      setUser(updated);
    },
    [user]
  );

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
    setIsOnboarded(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isOnboarded,
        login,
        register,
        logout,
        updateGoals,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
