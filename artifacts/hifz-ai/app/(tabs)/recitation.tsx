import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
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

export default function RecitationTab() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getPagePerformance, getLessonPlan } = useRecitation();
  const [selectedJuz, setSelectedJuz] = useState(30);

  const difficulty = user?.goals?.difficulty ?? "medium";
  const dailyPages = user?.goals?.dailyPages ?? 1;
  const targetJuz = user?.goals?.targetJuz ?? 30;
  const lessonPlan = getLessonPlan(difficulty, dailyPages, targetJuz);
  const todayPages = lessonPlan[0]?.pages ?? [];

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const selectedPages = getPageForJuz(selectedJuz);

  const juzList = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Recite</Text>
        {todayPages.length > 0 && (
          <TouchableOpacity
            style={[styles.todayBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => router.push({ pathname: "/recitation/[id]", params: { id: todayPages[0] } })}
          >
            <Ionicons name="mic" size={16} color="#FFFFFF" />
            <Text style={styles.todayBtnText}>Today's Page</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.juzSelector}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={juzList}
          keyExtractor={(item) => item.toString()}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          renderItem={({ item: juz }) => (
            <TouchableOpacity
              style={[
                styles.juzChip,
                {
                  backgroundColor: selectedJuz === juz ? colors.primary : colors.card,
                  borderColor: selectedJuz === juz ? colors.primary : colors.border,
                  borderRadius: 20,
                },
              ]}
              onPress={() => setSelectedJuz(juz)}
            >
              <Text
                style={[
                  styles.juzChipText,
                  {
                    color: selectedJuz === juz ? colors.primaryForeground : colors.foreground,
                  },
                ]}
              >
                Juz {juz}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={[styles.juzInfo, { paddingHorizontal: 20 }]}>
        <Text style={[styles.juzName, { color: colors.foreground }]}>
          {JUZ_INFO[selectedJuz]?.name ?? `Juz ${selectedJuz}`}
        </Text>
        <Text style={[styles.juzSub, { color: colors.mutedForeground }]}>
          {selectedPages.length} pages · tap a page to recite
        </Text>
      </View>

      <FlatList
        data={selectedPages}
        keyExtractor={(item) => item.toString()}
        numColumns={4}
        contentContainerStyle={[
          styles.pageGrid,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 },
        ]}
        renderItem={({ item: page }) => (
          <TouchableOpacity
            onPress={() => router.push({ pathname: "/recitation/[id]", params: { id: page } })}
            style={styles.pageWrapper}
          >
            <PageCard
              pageNumber={page}
              performance={getPagePerformance(page, difficulty)}
              size={64}
            />
            {todayPages.includes(page) && (
              <View style={[styles.todayDot, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: "800" },
  todayBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8 },
  todayBtnText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  juzSelector: { marginBottom: 16 },
  juzChip: { paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  juzChipText: { fontSize: 13, fontWeight: "600" },
  juzInfo: { marginBottom: 12 },
  juzName: { fontSize: 18, fontWeight: "700" },
  juzSub: { fontSize: 12, marginTop: 2 },
  pageGrid: { paddingHorizontal: 16, paddingTop: 8 },
  pageWrapper: { position: "relative", alignItems: "center" },
  todayDot: { position: "absolute", bottom: 6, width: 6, height: 6, borderRadius: 3 },
});
