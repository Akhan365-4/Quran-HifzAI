import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth, DifficultyLevel, UserGoals } from "@/contexts/AuthContext";
import { useRecitation } from "@/contexts/RecitationContext";
import { useColors } from "@/hooks/useColors";
import { DifficultyBadge } from "@/components/DifficultyBadge";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateGoals } = useAuth();
  const { sessions, streak, totalPagesMemorized, getLessonPlan } = useRecitation();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const difficulty = user?.goals?.difficulty ?? "medium";
  const dailyPages = user?.goals?.dailyPages ?? 1;
  const targetJuz = user?.goals?.targetJuz ?? 30;
  const lessonPlan = getLessonPlan(difficulty, dailyPages, targetJuz);

  const handleDifficultyChange = async (d: DifficultyLevel) => {
    if (!user) return;
    await updateGoals({ ...user.goals, difficulty: d });
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/");
        },
      },
    ]);
  };

  const totalSessions = sessions.length;
  const avgMistakes =
    totalSessions > 0
      ? Math.round(sessions.reduce((s, sess) => s + sess.mistakes, 0) / totalSessions * 10) / 10
      : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80, paddingTop: topInset + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{(user?.name ?? "U")[0].toUpperCase()}</Text>
        </View>
        <View>
          <Text style={[styles.profileName, { color: colors.foreground }]}>{user?.name}</Text>
          <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
          <Text style={[styles.memberSince, { color: colors.mutedForeground }]}>
            Member since {user ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
          </Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label: "Streak", value: `${streak}d`, icon: "flame" as const, color: colors.accent },
          { label: "Pages", value: totalPagesMemorized, icon: "book-outline" as const, color: colors.primary },
          { label: "Sessions", value: totalSessions, icon: "mic-outline" as const, color: colors.primary },
          { label: "Avg Mistakes", value: avgMistakes, icon: "close-circle-outline" as const, color: avgMistakes <= 2 ? colors.success : colors.warning },
        ].map((stat) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Ionicons name={stat.icon} size={20} color={stat.color} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Difficulty Level</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          Change how strictly your recitation is evaluated
        </Text>
        <View style={styles.diffRow}>
          {(["easy", "medium", "pro"] as DifficultyLevel[]).map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.diffChip,
                {
                  backgroundColor: difficulty === d ? colors.primary : colors.secondary,
                  borderRadius: 20,
                },
              ]}
              onPress={() => handleDifficultyChange(d)}
            >
              <Text style={[styles.diffText, { color: difficulty === d ? colors.primaryForeground : colors.foreground }]}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.planTitle, { color: colors.foreground }]}>My Lesson Plan</Text>
        <Text style={[styles.planSub, { color: colors.mutedForeground }]}>
          {dailyPages} page{dailyPages > 1 ? "s" : ""}/day · Target: Juz {targetJuz} · {lessonPlan.length} days
        </Text>
        {lessonPlan.slice(0, 14).map((lesson) => (
          <View
            key={lesson.day}
            style={[
              styles.lessonRow,
              {
                backgroundColor: lesson.isToday
                  ? `${colors.primary}10`
                  : colors.card,
                borderColor: lesson.isToday ? colors.primary : colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={[styles.dayBadge, { backgroundColor: lesson.isCompleted ? colors.success : lesson.isToday ? colors.primary : colors.secondary }]}>
              <Text style={[styles.dayNum, { color: lesson.isCompleted || lesson.isToday ? "#FFFFFF" : colors.foreground }]}>
                {lesson.day}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.lessonDate, { color: colors.mutedForeground }]}>
                {new Date(lesson.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                {lesson.isToday ? " · Today" : ""}
              </Text>
              <Text style={[styles.lessonPages, { color: colors.foreground }]}>
                Page{lesson.pages.length > 1 ? "s" : ""} {lesson.pages.join(", ")}
              </Text>
            </View>
            {lesson.isCompleted ? (
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            ) : lesson.isToday ? (
              <TouchableOpacity
                onPress={() => router.push({ pathname: "/recitation/[id]", params: { id: lesson.pages[0] } })}
              >
                <Ionicons name="play-circle" size={20} color={colors.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
        {lessonPlan.length > 14 && (
          <Text style={[styles.moreText, { color: colors.mutedForeground }]}>
            +{lessonPlan.length - 14} more days...
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "800" },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, marginHorizontal: 20, borderWidth: 1, marginBottom: 20 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontSize: 24, fontWeight: "700" },
  profileName: { fontSize: 17, fontWeight: "700" },
  profileEmail: { fontSize: 13, marginTop: 2 },
  memberSince: { fontSize: 11, marginTop: 4 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  statCard: { width: "47%", padding: 14, alignItems: "center", gap: 4, borderWidth: 1 },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "600" },
  section: { paddingHorizontal: 20, marginHorizontal: 20, marginBottom: 20, padding: 18, borderWidth: 1 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  sectionSub: { fontSize: 13, marginBottom: 14 },
  diffRow: { flexDirection: "row", gap: 8 },
  diffChip: { paddingHorizontal: 18, paddingVertical: 8 },
  diffText: { fontSize: 14, fontWeight: "700" },
  planTitle: { fontSize: 18, fontWeight: "700", paddingHorizontal: 20, marginBottom: 6 },
  planSub: { fontSize: 13, paddingHorizontal: 20, marginBottom: 14 },
  lessonRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderWidth: 1, marginHorizontal: 20, marginBottom: 8 },
  dayBadge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  dayNum: { fontSize: 13, fontWeight: "700" },
  lessonDate: { fontSize: 11 },
  lessonPages: { fontSize: 14, fontWeight: "600", marginTop: 1 },
  moreText: { textAlign: "center", fontSize: 13, paddingVertical: 12 },
});
