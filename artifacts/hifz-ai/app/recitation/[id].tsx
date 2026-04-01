import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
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

import { useAuth } from "@/contexts/AuthContext";
import { useRecitation } from "@/contexts/RecitationContext";
import { getPageContent } from "@/data/quran";
import { useColors } from "@/hooks/useColors";
import { QuranWord, WordState } from "@/components/QuranWord";
import { VoiceButton } from "@/components/VoiceButton";
import { ReciterPlayer } from "@/components/ReciterPlayer";

type RecitationState = "idle" | "recording" | "reviewing";

export default function RecitationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pageNumber = parseInt(id ?? "1");
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { saveSession } = useRecitation();

  const page = getPageContent(pageNumber);
  const allWords = page.ayahs.flatMap((a) => a.words);

  const [recitationState, setRecitationState] = useState<RecitationState>("idle");
  const [wordStates, setWordStates] = useState<WordState[]>(
    allWords.map(() => "hidden")
  );
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [mistakeIndices, setMistakeIndices] = useState<Set<number>>(new Set());
  const [showReciter, setShowReciter] = useState(false);
  const [startTime] = useState(Date.now());

  const difficulty = user?.goals?.difficulty ?? "medium";

  const revealNextWord = useCallback(
    (isCorrect: boolean) => {
      const idx = currentWordIndex;
      if (idx >= allWords.length) return;

      setWordStates((prev) => {
        const next = [...prev];
        next[idx] = isCorrect ? "revealed" : "mistake";
        return next;
      });

      if (!isCorrect) {
        setMistakes((m) => m + 1);
        setMistakeIndices((prev) => new Set([...prev, idx]));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const nextIdx = idx + 1;
      setCurrentWordIndex(nextIdx);

      if (nextIdx >= allWords.length) {
        setTimeout(() => finishRecitation(), 800);
      }
    },
    [currentWordIndex, allWords.length]
  );

  const simulateWordRecognition = useCallback(() => {
    if (currentWordIndex >= allWords.length) return;
    const isCorrect = Math.random() > 0.25;
    revealNextWord(isCorrect);
  }, [currentWordIndex, allWords.length, revealNextWord]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = () => {
    setRecitationState("recording");
    setWordStates(allWords.map(() => "hidden"));
    setCurrentWordIndex(0);
    setMistakes(0);
    setMistakeIndices(new Set());

    intervalRef.current = setInterval(simulateWordRecognition, 1200);
  };

  const stopRecording = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRecitationState("reviewing");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (recitationState === "recording") {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(simulateWordRecognition, 1200);
    }
  }, [simulateWordRecognition, recitationState]);

  const finishRecitation = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRecitationState("reviewing");

    const duration = Math.floor((Date.now() - startTime) / 1000);
    await saveSession({
      pageNumber,
      juzNumber: page.juzNumber,
      mistakes,
      completedAt: new Date().toISOString(),
      duration,
    });
  };

  const getPerformanceLabel = () => {
    if (difficulty === "easy") {
      if (mistakes === 0) return "Elite";
      if (mistakes <= 4) return "Good";
      if (mistakes <= 6) return "Average";
      return "Needs Work";
    }
    if (difficulty === "medium") {
      if (mistakes === 0) return "Elite";
      if (mistakes <= 2) return "Good";
      if (mistakes <= 4) return "Average";
      return "Needs Work";
    }
    if (mistakes === 0) return "Elite";
    if (mistakes <= 1) return "Good";
    if (mistakes <= 2) return "Average";
    return "Needs Work";
  };

  const getPerformanceColor = () => {
    const label = getPerformanceLabel();
    if (label === "Elite" || label === "Good") return colors.success;
    if (label === "Average") return colors.warning;
    return colors.error;
  };

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topInset + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.topCenter}>
          <Text style={[styles.pageLabel, { color: colors.foreground }]}>
            Page {pageNumber}
          </Text>
          <Text style={[styles.juzLabel, { color: colors.mutedForeground }]}>
            Juz {page.juzNumber}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowReciter(true)} style={styles.reciterBtn}>
          <Ionicons name="headset-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.quranContent}
        showsVerticalScrollIndicator={false}
      >
        {recitationState === "idle" && (
          <View style={styles.idleOverlay}>
            <Text style={[styles.idleArabic, { color: colors.accent }]}>
              اقرأ باسم ربك
            </Text>
            <Text style={[styles.idleText, { color: colors.mutedForeground }]}>
              Press the mic button below to begin your recitation
            </Text>
          </View>
        )}

        {page.ayahs.map((ayah, ayahIndex) => {
          const wordOffset = page.ayahs
            .slice(0, ayahIndex)
            .reduce((acc, a) => acc + a.words.length, 0);
          return (
            <View key={ayah.number} style={styles.ayahWrap}>
              <View style={styles.wordRow}>
                {ayah.words.map((word, wIdx) => {
                  const globalIdx = wordOffset + wIdx;
                  return (
                    <QuranWord
                      key={`${ayahIndex}-${wIdx}`}
                      word={word}
                      state={wordStates[globalIdx] ?? "hidden"}
                    />
                  );
                })}
              </View>
              <View style={[styles.ayahNumber, { backgroundColor: colors.muted }]}>
                <Text style={[styles.ayahNumberText, { color: colors.mutedForeground }]}>
                  {ayah.ayahInSurah}
                </Text>
              </View>
            </View>
          );
        })}

        {recitationState === "reviewing" && (
          <View
            style={[
              styles.reviewCard,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Text
              style={[styles.reviewTitle, { color: getPerformanceColor() }]}
            >
              {getPerformanceLabel()}
            </Text>
            <Text style={[styles.reviewMistakes, { color: colors.foreground }]}>
              {mistakes} mistake{mistakes !== 1 ? "s" : ""} on this page
            </Text>

            {mistakes > 0 && (
              <TouchableOpacity
                style={[styles.reviewListenBtn, { backgroundColor: `${colors.primary}15`, borderRadius: colors.radius }]}
                onPress={() => setShowReciter(true)}
              >
                <Ionicons name="headset-outline" size={18} color={colors.primary} />
                <Text style={[styles.reviewListenText, { color: colors.primary }]}>
                  Listen & Correct
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.reviewActions}>
              <TouchableOpacity
                style={[styles.reviewBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => {
                  setRecitationState("idle");
                  setWordStates(allWords.map(() => "hidden"));
                  setCurrentWordIndex(0);
                  setMistakes(0);
                  setMistakeIndices(new Set());
                }}
              >
                <Ionicons name="refresh" size={18} color={colors.foreground} />
                <Text style={[styles.reviewBtnText, { color: colors.foreground }]}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.reviewBtnPrimary, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
                onPress={() => router.back()}
              >
                <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                <Text style={styles.reviewBtnPrimaryText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {recitationState !== "reviewing" && (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: colors.background,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 12,
            },
          ]}
        >
          <View style={styles.mistakeCounter}>
            <Text style={[styles.mistakeNum, { color: mistakes > 3 ? colors.error : colors.foreground }]}>
              {mistakes}
            </Text>
            <Text style={[styles.mistakeLabel, { color: colors.mutedForeground }]}>
              mistake{mistakes !== 1 ? "s" : ""}
            </Text>
          </View>

          <VoiceButton
            isRecording={recitationState === "recording"}
            onPress={
              recitationState === "idle" ? startRecording : stopRecording
            }
            size={72}
          />

          <View style={styles.wordProgress}>
            <Text style={[styles.wordNum, { color: colors.foreground }]}>
              {currentWordIndex}
            </Text>
            <Text style={[styles.wordTotal, { color: colors.mutedForeground }]}>
              /{allWords.length}
            </Text>
          </View>
        </View>
      )}

      <ReciterPlayer
        pageNumber={pageNumber}
        isVisible={showReciter}
        onClose={() => setShowReciter(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  topCenter: { flex: 1, alignItems: "center" },
  pageLabel: { fontSize: 16, fontWeight: "700" },
  juzLabel: { fontSize: 12 },
  reciterBtn: { padding: 4 },
  quranContent: {
    padding: 20,
    paddingBottom: 40,
  },
  idleOverlay: { alignItems: "center", paddingVertical: 32, gap: 12 },
  idleArabic: { fontSize: 22, fontWeight: "700" },
  idleText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  ayahWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 8,
    gap: 2,
  },
  wordRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    flex: 1,
  },
  ayahNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  ayahNumberText: { fontSize: 11, fontWeight: "700" },
  reviewCard: { margin: 16, padding: 24, borderWidth: 1, alignItems: "center", gap: 12 },
  reviewTitle: { fontSize: 28, fontWeight: "800" },
  reviewMistakes: { fontSize: 16 },
  reviewListenBtn: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, width: "100%", justifyContent: "center" },
  reviewListenText: { fontSize: 15, fontWeight: "700" },
  reviewActions: { flexDirection: "row", gap: 12, width: "100%", marginTop: 4 },
  reviewBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderWidth: 1 },
  reviewBtnText: { fontSize: 14, fontWeight: "600" },
  reviewBtnPrimary: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  reviewBtnPrimaryText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 40,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  mistakeCounter: { alignItems: "center", width: 48 },
  mistakeNum: { fontSize: 24, fontWeight: "800" },
  mistakeLabel: { fontSize: 11 },
  wordProgress: { flexDirection: "row", alignItems: "baseline", width: 48, justifyContent: "center" },
  wordNum: { fontSize: 18, fontWeight: "800" },
  wordTotal: { fontSize: 13 },
});
