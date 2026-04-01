import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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
import { getPageForJuz, JUZ_INFO } from "@/data/quran";
import { useColors } from "@/hooks/useColors";
import { PageCard } from "@/components/PageCard";

export default function JuzScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getPagePerformance } = useRecitation();
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null);

  const difficulty = user?.goals?.difficulty ?? "medium";
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const juzList = Array.from({ length: 30 }, (_, i) => i + 1);

  const getJuzColor = (juz: number) => {
    const pages = getPageForJuz(juz);
    let good = 0, average = 0, poor = 0, untouched = 0;
    for (const p of pages) {
      const perf = getPagePerformance(p, difficulty);
      if (perf === "good") good++;
      else if (perf === "average") average++;
      else if (perf === "poor") poor++;
      else untouched++;
    }
    if (untouched === pages.length) return "untouched";
    if (good > average + poor) return "good";
    if (poor > good + average) return "poor";
    return "average";
  };

  const juzColors = React.useMemo(
    () => juzList.map((j) => ({ juz: j, color: getJuzColor(j) })),
    [getPagePerformance, difficulty]
  );

  const renderJuzCard = ({ item: { juz, color } }: { item: { juz: number; color: string } }) => {
    const bg =
      color === "good"
        ? colors.pageGood
        : color === "average"
        ? colors.pageAverage
        : color === "poor"
        ? colors.pagePoor
        : colors.border;

    return (
      <TouchableOpacity
        style={[
          styles.juzCard,
          {
            backgroundColor: color === "untouched" ? colors.card : `${bg}20`,
            borderColor: color === "untouched" ? colors.border : bg,
            borderRadius: 8,
          },
        ]}
        onPress={() => setSelectedJuz(juz === selectedJuz ? null : juz)}
      >
        <Text style={[styles.juzNumber, { color: colors.foreground }]}>
          {juz}
        </Text>
        <Text style={[styles.juzName, { color: colors.mutedForeground }]}>
          {JUZ_INFO[juz]?.name?.split(" ").slice(0, 1).join(" ") ?? ""}
        </Text>
        <View style={[styles.juzColorDot, { backgroundColor: bg }]} />
      </TouchableOpacity>
    );
  };

  const selectedPages = selectedJuz ? getPageForJuz(selectedJuz) : [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Juz Overview</Text>
        <View style={styles.legend}>
          {[
            { color: colors.pageGood, label: "Good" },
            { color: colors.pageAverage, label: "Average" },
            { color: colors.pagePoor, label: "Needs Work" },
            { color: colors.border, label: "Untouched" },
          ].map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        <FlatList
          data={juzColors}
          keyExtractor={(item) => item.juz.toString()}
          numColumns={5}
          scrollEnabled={false}
          renderItem={renderJuzCard}
          contentContainerStyle={styles.juzGrid}
        />

        {selectedJuz && (
          <View style={[styles.pageGrid, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={styles.pageGridHeader}>
              <Text style={[styles.pageGridTitle, { color: colors.foreground }]}>
                Juz {selectedJuz} — {JUZ_INFO[selectedJuz]?.name ?? ""}
              </Text>
              <TouchableOpacity onPress={() => setSelectedJuz(null)}>
                <Ionicons name="close" size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.pageGridSubtitle, { color: colors.mutedForeground }]}>
              {selectedPages.length} pages — tap to recite
            </Text>
            <View style={styles.pagesWrap}>
              {selectedPages.map((p) => (
                <PageCard
                  key={p}
                  pageNumber={p}
                  performance={getPagePerformance(p, difficulty)}
                  onPress={(pg) => router.push({ pathname: "/recitation/[id]", params: { id: pg } })}
                  size={48}
                />
              ))}
            </View>
          </View>
        )}

        <View style={[styles.colorGuide, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.guideTitle, { color: colors.foreground }]}>Performance Guide ({difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Mode)</Text>
          {[
            { color: colors.pageGood, label: "Elite / Good", desc: difficulty === "easy" ? "0–4 mistakes" : difficulty === "medium" ? "0–2 mistakes" : "0–1 mistake" },
            { color: colors.pageAverage, label: "Average", desc: difficulty === "easy" ? "5–6 mistakes" : difficulty === "medium" ? "3–4 mistakes" : "2 mistakes" },
            { color: colors.pagePoor, label: "Needs Work", desc: difficulty === "easy" ? "7+ mistakes" : difficulty === "medium" ? "5+ mistakes" : "3+ mistakes" },
          ].map((row) => (
            <View key={row.label} style={styles.guideRow}>
              <View style={[styles.guideColorBar, { backgroundColor: row.color }]} />
              <View>
                <Text style={[styles.guideLabel, { color: colors.foreground }]}>{row.label}</Text>
                <Text style={[styles.guideDesc, { color: colors.mutedForeground }]}>{row.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: "800", marginBottom: 12 },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 11, fontWeight: "600" },
  content: { paddingHorizontal: 20, paddingTop: 8 },
  juzGrid: { gap: 4 },
  juzCard: { width: "18%", margin: "1%", aspectRatio: 0.75, alignItems: "center", justifyContent: "center", borderWidth: 1.5, gap: 2 },
  juzNumber: { fontSize: 14, fontWeight: "800" },
  juzName: { fontSize: 7, textAlign: "center", lineHeight: 9 },
  juzColorDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  pageGrid: { marginTop: 16, padding: 16, borderWidth: 1 },
  pageGridHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  pageGridTitle: { fontSize: 15, fontWeight: "700" },
  pageGridSubtitle: { fontSize: 12, marginBottom: 12 },
  pagesWrap: { flexDirection: "row", flexWrap: "wrap" },
  colorGuide: { marginTop: 16, padding: 16, borderWidth: 1 },
  guideTitle: { fontSize: 13, fontWeight: "700", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  guideRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 10 },
  guideColorBar: { width: 4, height: 36, borderRadius: 2, marginTop: 2 },
  guideLabel: { fontSize: 13, fontWeight: "600" },
  guideDesc: { fontSize: 12, marginTop: 1 },
});
