import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useRecitation } from "@/contexts/RecitationContext";
import { useColors } from "@/hooks/useColors";
import { DifficultyBadge } from "@/components/DifficultyBadge";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { sessions, streak, totalPagesMemorized, getLessonPlan } = useRecitation();

  const difficulty = user?.goals?.difficulty ?? "medium";
  const dailyPages = user?.goals?.dailyPages ?? 1;
  const targetJuz = user?.goals?.targetJuz ?? 30;
  const lessonPlan = getLessonPlan(difficulty, dailyPages, targetJuz);
  const todayLesson = lessonPlan[0];
  const upcomingLessons = lessonPlan.slice(1, 4);

  const todayCompleted = todayLesson?.isCompleted ?? false;
  const todayProgress = todayLesson
    ? todayLesson.pages.filter((p) =>
        sessions.some((s) => s.pageNumber === p)
      ).length
    : 0;

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80, paddingTop: topInset + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            السلام عليكم
          </Text>
          <Text style={[styles.name, { color: colors.foreground }]}>
            {user?.name ?? "Learner"}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          style={[styles.avatarBtn, { backgroundColor: colors.primary, borderRadius: 22 }]}
        >
          <Text style={styles.avatarText}>
            {(user?.name ?? "U")[0].toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="flame" size={22} color={colors.accent} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>{streak}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Day Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="book-outline" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>{totalPagesMemorized}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Pages</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Ionicons name="trophy-outline" size={22} color={colors.warning} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>Juz {targetJuz}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Target</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Lesson</Text>
        <View style={[styles.todayCard, { backgroundColor: todayCompleted ? `${colors.success}10` : colors.card, borderColor: todayCompleted ? colors.success : colors.border, borderRadius: colors.radius }]}>
          {todayLesson ? (
            <>
              <View style={styles.todayHeader}>
                <View>
                  <Text style={[styles.todayDate, { color: colors.mutedForeground }]}>
                    {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                  </Text>
                  <Text style={[styles.todayPages, { color: colors.foreground }]}>
                    Page{todayLesson.pages.length > 1 ? "s" : ""} {todayLesson.pages.join(", ")}
                  </Text>
                </View>
                <DifficultyBadge difficulty={difficulty} />
              </View>

              <View style={styles.progressBar}>
                <View style={[styles.progressTrack, { backgroundColor: colors.muted, borderRadius: 4 }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${(todayProgress / todayLesson.pages.length) * 100}%`,
                        backgroundColor: todayCompleted ? colors.success : colors.primary,
                        borderRadius: 4,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                  {todayProgress}/{todayLesson.pages.length}
                </Text>
              </View>

              {!todayCompleted ? (
                <TouchableOpacity
                  style={[styles.startBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
                  onPress={() => router.push({ pathname: "/recitation/[id]", params: { id: todayLesson.pages[todayProgress] ?? todayLesson.pages[0] } })}
                >
                  <Ionicons name="mic" size={18} color="#FFFFFF" />
                  <Text style={styles.startBtnText}>
                    {todayProgress > 0 ? "Continue" : "Begin Recitation"}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={[styles.completedBadge, { backgroundColor: `${colors.success}20` }]}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.completedText, { color: colors.success }]}>
                    Today's lesson completed!
                  </Text>
                </View>
              )}
            </>
          ) : (
            <Text style={[styles.noLesson, { color: colors.mutedForeground }]}>No lesson planned for today</Text>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Upcoming</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/profile")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>Full Plan</Text>
          </TouchableOpacity>
        </View>
        {upcomingLessons.map((lesson) => (
          <View key={lesson.day} style={[styles.upcomingCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={[styles.upcomingDot, { backgroundColor: lesson.isCompleted ? colors.success : colors.muted }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.upcomingDate, { color: colors.mutedForeground }]}>
                {new Date(lesson.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </Text>
              <Text style={[styles.upcomingPages, { color: colors.foreground }]}>
                Page{lesson.pages.length > 1 ? "s" : ""} {lesson.pages.join(", ")}
              </Text>
            </View>
            {lesson.isCompleted && <Ionicons name="checkmark" size={18} color={colors.success} />}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Access</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            onPress={() => router.push("/(tabs)/juz")}
          >
            <MaterialCommunityIcons name="book-open-page-variant" size={24} color={colors.primary} />
            <Text style={[styles.quickLabel, { color: colors.foreground }]}>Juz Overview</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            onPress={() => router.push({ pathname: "/recitation/[id]", params: { id: 1 } })}
          >
            <Ionicons name="mic-outline" size={24} color={colors.primary} />
            <Text style={[styles.quickLabel, { color: colors.foreground }]}>Free Recite</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginBottom: 24 },
  greeting: { fontSize: 14 },
  name: { fontSize: 22, fontWeight: "800" },
  avatarBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  statsRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 28 },
  statCard: { flex: 1, padding: 14, alignItems: "center", gap: 4, borderWidth: 1 },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "600" },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  seeAll: { fontSize: 13, fontWeight: "600" },
  todayCard: { padding: 18, borderWidth: 1, gap: 14 },
  todayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  todayDate: { fontSize: 12, marginBottom: 4 },
  todayPages: { fontSize: 18, fontWeight: "700" },
  progressBar: { flexDirection: "row", alignItems: "center", gap: 10 },
  progressTrack: { flex: 1, height: 6 },
  progressFill: { height: 6 },
  progressText: { fontSize: 12, fontWeight: "600", width: 30 },
  startBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 13, gap: 8 },
  startBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  completedBadge: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 6, borderRadius: 8 },
  completedText: { fontSize: 14, fontWeight: "600" },
  noLesson: { textAlign: "center", paddingVertical: 20, fontSize: 14 },
  upcomingCard: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, marginBottom: 8, gap: 12 },
  upcomingDot: { width: 8, height: 8, borderRadius: 4 },
  upcomingDate: { fontSize: 12, marginBottom: 2 },
  upcomingPages: { fontSize: 14, fontWeight: "600" },
  quickRow: { flexDirection: "row", gap: 12 },
  quickBtn: { flex: 1, padding: 18, alignItems: "center", gap: 8, borderWidth: 1 },
  quickLabel: { fontSize: 13, fontWeight: "600", textAlign: "center" },
});
