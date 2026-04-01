import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { useAuth, DifficultyLevel, UserGoals } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const STEPS = ["Account", "Goals", "Difficulty"];

const DIFFICULTY_OPTIONS: {
  value: DifficultyLevel;
  label: string;
  description: string;
  rubric: string;
}[] = [
  {
    value: "easy",
    label: "Easy",
    description: "Gentle start for beginners",
    rubric: "0 = Elite · ≤4 Good · ≤6 Average",
  },
  {
    value: "medium",
    label: "Medium",
    description: "Balanced challenge for steady progress",
    rubric: "0 = Elite · ≤2 Good · ≤4 Average",
  },
  {
    value: "pro",
    label: "Pro",
    description: "High precision, minimal errors",
    rubric: "0 = Elite · 1 Good · ≤2 Average",
  },
];

export default function RegisterScreen() {
  const colors = useColors();
  const { register, updateGoals, completeOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [dailyPages, setDailyPages] = useState(1);
  const [targetJuz, setTargetJuz] = useState(30);
  const [reminderTime, setReminderTime] = useState("06:00");

  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");

  const handleNext = async () => {
    if (step === 0) {
      if (!name.trim() || !email.trim() || !password.trim()) {
        Alert.alert("Missing Fields", "Please fill in all fields.");
        return;
      }
      if (password.length < 6) {
        Alert.alert("Weak Password", "Password must be at least 6 characters.");
        return;
      }
      setStep(1);
    } else if (step === 1) {
      setStep(2);
    } else {
      setIsLoading(true);
      try {
        await register(name.trim(), email.trim().toLowerCase(), password);
        const goals: UserGoals = {
          dailyPages,
          targetJuz,
          reminderTime,
          difficulty,
        };
        await updateGoals(goals);
        await completeOnboarding();
        router.replace("/(tabs)/home");
      } catch (e: any) {
        Alert.alert("Error", e.message || "Registration failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: Platform.OS === "web" ? 67 : 60 }]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (step > 0 ? setStep(step - 1) : router.back())}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>

        <View style={styles.stepIndicator}>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.stepItem}>
              <View
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      i <= step ? colors.primary : colors.border,
                    width: i === step ? 24 : 10,
                    borderRadius: 5,
                  },
                ]}
              />
              {i < STEPS.length - 1 && (
                <View style={[styles.stepLine, { backgroundColor: i < step ? colors.primary : colors.border }]} />
              )}
            </View>
          ))}
        </View>

        <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
          Step {step + 1} of {STEPS.length} — {STEPS[step]}
        </Text>

        {step === 0 && (
          <View style={styles.form}>
            <Text style={[styles.title, { color: colors.foreground }]}>Create Account</Text>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Your Name</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}
                value={name}
                onChangeText={setName}
                placeholder="Ahmad"
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Email</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Password</Text>
              <View style={[styles.passwordWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}>
                <TextInput
                  style={[styles.passwordInput, { color: colors.foreground }]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  placeholder="Min 6 characters"
                  placeholderTextColor={colors.mutedForeground}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Ionicons name={showPass ? "eye-off" : "eye"} size={20} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={styles.form}>
            <Text style={[styles.title, { color: colors.foreground }]}>Set Your Goals</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
              We'll build a personalized lesson plan based on your targets
            </Text>

            <View style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>Daily Pages</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  onPress={() => setDailyPages(Math.max(1, dailyPages - 1))}
                  style={[styles.counterBtn, { backgroundColor: colors.secondary, borderRadius: 8 }]}
                >
                  <Ionicons name="remove" size={20} color={colors.foreground} />
                </TouchableOpacity>
                <Text style={[styles.counterValue, { color: colors.foreground }]}>{dailyPages}</Text>
                <TouchableOpacity
                  onPress={() => setDailyPages(Math.min(10, dailyPages + 1))}
                  style={[styles.counterBtn, { backgroundColor: colors.secondary, borderRadius: 8 }]}
                >
                  <Ionicons name="add" size={20} color={colors.foreground} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>Target Juz</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  onPress={() => setTargetJuz(Math.max(1, targetJuz - 1))}
                  style={[styles.counterBtn, { backgroundColor: colors.secondary, borderRadius: 8 }]}
                >
                  <Ionicons name="remove" size={20} color={colors.foreground} />
                </TouchableOpacity>
                <Text style={[styles.counterValue, { color: colors.foreground }]}>Juz {targetJuz}</Text>
                <TouchableOpacity
                  onPress={() => setTargetJuz(Math.min(30, targetJuz + 1))}
                  style={[styles.counterBtn, { backgroundColor: colors.secondary, borderRadius: 8 }]}
                >
                  <Ionicons name="add" size={20} color={colors.foreground} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.infoBox, { backgroundColor: `${colors.accent}15`, borderRadius: colors.radius }]}>
              <Ionicons name="bulb-outline" size={16} color={colors.accent} />
              <Text style={[styles.infoText, { color: colors.accent }]}>
                At {dailyPages} page{dailyPages > 1 ? "s" : ""}/day, you'll complete Juz {targetJuz} in approximately {Math.ceil((targetJuz * 20) / dailyPages)} days
              </Text>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.form}>
            <Text style={[styles.title, { color: colors.foreground }]}>Choose Difficulty</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
              Select how strictly your recitation is evaluated
            </Text>

            {DIFFICULTY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.diffOption,
                  {
                    backgroundColor:
                      difficulty === opt.value ? `${colors.primary}15` : colors.card,
                    borderColor:
                      difficulty === opt.value ? colors.primary : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => setDifficulty(opt.value)}
              >
                <View style={styles.diffLeft}>
                  <Text style={[styles.diffLabel, { color: colors.foreground }]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.diffDesc, { color: colors.mutedForeground }]}>
                    {opt.description}
                  </Text>
                  <Text style={[styles.diffRubric, { color: colors.accent }]}>
                    {opt.rubric}
                  </Text>
                </View>
                {difficulty === opt.value && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: isLoading ? 0.7 : 1 }]}
          onPress={handleNext}
          disabled={isLoading}
        >
          <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>
            {step < STEPS.length - 1 ? "Continue" : isLoading ? "Creating..." : "Start Learning"}
          </Text>
          {!isLoading && <Ionicons name="arrow-forward" size={18} color={colors.primaryForeground} />}
        </TouchableOpacity>

        {step === 0 && (
          <View style={styles.loginLink}>
            <Text style={[styles.loginText, { color: colors.mutedForeground }]}>
              Already have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={[styles.link, { color: colors.primary }]}>Sign in</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { marginBottom: 20 },
  stepIndicator: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  stepItem: { flexDirection: "row", alignItems: "center" },
  stepDot: { height: 10 },
  stepLine: { width: 24, height: 2, marginHorizontal: 4 },
  stepLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 24 },
  form: { gap: 16, marginBottom: 24 },
  title: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  sectionSubtitle: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  input: { padding: 14, fontSize: 15, borderWidth: 1 },
  passwordWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  passwordInput: { flex: 1, padding: 14, fontSize: 15 },
  eyeBtn: { paddingHorizontal: 14 },
  goalCard: { padding: 16, borderWidth: 1 },
  goalLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 },
  counterRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  counterBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  counterValue: { fontSize: 22, fontWeight: "700" },
  infoBox: { flexDirection: "row", alignItems: "flex-start", padding: 12, gap: 8 },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },
  diffOption: { padding: 16, borderWidth: 1.5, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  diffLeft: { flex: 1, gap: 3 },
  diffLabel: { fontSize: 16, fontWeight: "700" },
  diffDesc: { fontSize: 13 },
  diffRubric: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  nextBtn: { paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  nextBtnText: { fontSize: 16, fontWeight: "700" },
  loginLink: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 20 },
  loginText: { fontSize: 14 },
  link: { fontSize: 14, fontWeight: "700" },
});
