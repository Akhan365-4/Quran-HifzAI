import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { DifficultyLevel } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

interface DifficultyBadgeProps {
  difficulty: DifficultyLevel;
  mistakes?: number;
  size?: "sm" | "md" | "lg";
}

function getDifficultyLabel(difficulty: DifficultyLevel) {
  switch (difficulty) {
    case "easy":
      return "Easy";
    case "medium":
      return "Medium";
    case "pro":
      return "Pro";
  }
}

function getMistakeLabel(mistakes: number, difficulty: DifficultyLevel) {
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
}

export function DifficultyBadge({
  difficulty,
  mistakes,
  size = "md",
}: DifficultyBadgeProps) {
  const colors = useColors();

  const getColor = () => {
    switch (difficulty) {
      case "easy":
        return colors.success;
      case "medium":
        return colors.warning;
      case "pro":
        return colors.error;
    }
  };

  const label =
    mistakes !== undefined
      ? getMistakeLabel(mistakes, difficulty)
      : getDifficultyLabel(difficulty);

  const fontSize = size === "sm" ? 10 : size === "lg" ? 14 : 12;
  const px = size === "sm" ? 6 : size === "lg" ? 12 : 8;
  const py = size === "sm" ? 2 : size === "lg" ? 6 : 4;
  const color = getColor();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${color}20`,
          borderColor: color,
          paddingHorizontal: px,
          paddingVertical: py,
          borderRadius: 20,
        },
      ]}
    >
      <Text style={[styles.text, { color, fontSize }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
