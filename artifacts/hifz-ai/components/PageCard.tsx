import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";

import { PerformanceColor } from "@/contexts/RecitationContext";
import { useColors } from "@/hooks/useColors";

interface PageCardProps {
  pageNumber: number;
  performance: PerformanceColor;
  onPress?: (pageNumber: number) => void;
  size?: number;
}

export function PageCard({ pageNumber, performance, onPress, size = 44 }: PageCardProps) {
  const colors = useColors();

  const getColor = () => {
    switch (performance) {
      case "good":
        return colors.pageGood;
      case "average":
        return colors.pageAverage;
      case "poor":
        return colors.pagePoor;
      default:
        return colors.pageUntouched;
    }
  };

  const bgColor = getColor();
  const isUntouched = performance === "untouched";

  return (
    <TouchableOpacity
      onPress={() => onPress?.(pageNumber)}
      style={[
        styles.card,
        {
          width: size,
          height: size * 1.35,
          borderRadius: 4,
          backgroundColor: isUntouched ? colors.card : `${bgColor}25`,
          borderWidth: 1.5,
          borderColor: isUntouched ? colors.border : bgColor,
        },
      ]}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.pageNum,
          {
            color: isUntouched ? colors.mutedForeground : bgColor,
            fontSize: size < 40 ? 8 : 10,
          },
        ]}
      >
        {pageNumber}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 3,
    margin: 3,
  },
  pageNum: {
    fontWeight: "600",
  },
});
