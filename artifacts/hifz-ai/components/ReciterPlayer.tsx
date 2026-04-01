import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { RECITERS } from "@/data/quran";
import { useColors } from "@/hooks/useColors";

interface ReciterPlayerProps {
  pageNumber: number;
  isVisible: boolean;
  onClose: () => void;
}

export function ReciterPlayer({ pageNumber, isVisible, onClose }: ReciterPlayerProps) {
  const colors = useColors();
  const [selectedReciter, setSelectedReciter] = useState(RECITERS[0]);
  const [speed, setSpeed] = useState(1.0);
  const [repeatCount, setRepeatCount] = useState("3");
  const [isPlaying, setIsPlaying] = useState(false);
  const [showReciterList, setShowReciterList] = useState(false);
  const [currentRepeat, setCurrentRepeat] = useState(0);

  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5];

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      setCurrentRepeat(1);
    } else {
      setCurrentRepeat(0);
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Listen & Correct
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.reciterSelector, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}
            onPress={() => setShowReciterList(true)}
          >
            <View>
              <Text style={[styles.reciterLabel, { color: colors.mutedForeground }]}>
                Reciter
              </Text>
              <Text style={[styles.reciterName, { color: colors.foreground }]}>
                {selectedReciter.name}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>

          <View style={styles.speedSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              Speed: {speed.toFixed(2)}x
            </Text>
            <View style={styles.speedOptions}>
              {speedOptions.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.speedChip,
                    {
                      backgroundColor:
                        speed === s ? colors.primary : colors.secondary,
                      borderRadius: 20,
                    },
                  ]}
                  onPress={() => setSpeed(s)}
                >
                  <Text
                    style={[
                      styles.speedText,
                      { color: speed === s ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {s}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.repeatSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              Repeat Count
            </Text>
            <View style={styles.repeatRow}>
              <TouchableOpacity
                onPress={() =>
                  setRepeatCount((v) => String(Math.max(1, parseInt(v) - 1)))
                }
                style={[styles.repeatBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}
              >
                <Ionicons name="remove" size={20} color={colors.foreground} />
              </TouchableOpacity>
              <TextInput
                value={repeatCount}
                onChangeText={(t) => setRepeatCount(t.replace(/[^0-9]/g, ""))}
                style={[
                  styles.repeatInput,
                  {
                    color: colors.foreground,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
                keyboardType="number-pad"
                maxLength={2}
              />
              <TouchableOpacity
                onPress={() =>
                  setRepeatCount((v) => String(Math.min(20, parseInt(v) + 1)))
                }
                style={[styles.repeatBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}
              >
                <Ionicons name="add" size={20} color={colors.foreground} />
              </TouchableOpacity>
            </View>
            {isPlaying && (
              <Text style={[styles.repeatProgress, { color: colors.accent }]}>
                Repeat {currentRepeat} / {repeatCount}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.playBtn,
              {
                backgroundColor: isPlaying ? colors.error : colors.primary,
                borderRadius: colors.radius,
              },
            ]}
            onPress={handlePlay}
          >
            <Ionicons
              name={isPlaying ? "stop" : "play"}
              size={24}
              color="#FFFFFF"
            />
            <Text style={styles.playBtnText}>
              {isPlaying ? "Stop" : "Play Recitation"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.pageNote, { color: colors.mutedForeground }]}>
            Page {pageNumber} · {selectedReciter.arabicName}
          </Text>
        </View>
      </View>

      <Modal visible={showReciterList} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View
            style={[
              styles.reciterSheet,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Choose Reciter
              </Text>
              <TouchableOpacity onPress={() => setShowReciterList(false)}>
                <Ionicons name="close" size={24} color={colors.foreground} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={RECITERS}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.reciterItem,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor:
                        selectedReciter.id === item.id
                          ? `${colors.primary}15`
                          : "transparent",
                    },
                  ]}
                  onPress={() => {
                    setSelectedReciter(item);
                    setShowReciterList(false);
                  }}
                >
                  <View>
                    <Text style={[styles.reciterItemName, { color: colors.foreground }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.reciterItemArabic, { color: colors.mutedForeground }]}>
                      {item.arabicName}
                    </Text>
                  </View>
                  {selectedReciter.id === item.id && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  reciterSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  reciterSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    marginBottom: 20,
  },
  reciterLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  reciterName: {
    fontSize: 15,
    fontWeight: "600",
  },
  speedSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  speedOptions: {
    flexDirection: "row",
    gap: 8,
  },
  speedChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  speedText: {
    fontSize: 13,
    fontWeight: "600",
  },
  repeatSection: {
    marginBottom: 24,
  },
  repeatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  repeatBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  repeatInput: {
    width: 60,
    height: 40,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    borderWidth: 1,
  },
  repeatProgress: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
  },
  playBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
    marginBottom: 12,
  },
  playBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  pageNote: {
    textAlign: "center",
    fontSize: 13,
  },
  reciterItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
  },
  reciterItemName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  reciterItemArabic: {
    fontSize: 13,
  },
});
